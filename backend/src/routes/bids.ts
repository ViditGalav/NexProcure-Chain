import { Router, Request, Response } from "express";
import db from "../database";
import { evaluateBid, ContractorData, BidData, TenderData } from "../services/aiEvaluator";

const router = Router();

// GET /api/bids - List all bids (filterable by tender_id)
router.get("/", (req: Request, res: Response) => {
    try {
        const { tender_id, status } = req.query;
        let query = `
      SELECT b.*, c.name as contractor_name, c.wallet_address as contractor_wallet,
             t.title as tender_title, t.budget as tender_budget
      FROM bids b 
      JOIN contractors c ON b.contractor_id = c.id
      JOIN tenders t ON b.tender_id = t.id
    `;
        const conditions: string[] = [];
        const params: any[] = [];

        if (tender_id) {
            conditions.push("b.tender_id = ?");
            params.push(tender_id);
        }
        if (status && status !== "all") {
            conditions.push("b.status = ?");
            params.push(status);
        }

        if (conditions.length > 0) {
            query += " WHERE " + conditions.join(" AND ");
        }
        query += " ORDER BY b.ai_score DESC";

        const bids = db.prepare(query).all(...params);

        // Parse ai_breakdown JSON
        const parsedBids = (bids as any[]).map(bid => ({
            ...bid,
            ai_breakdown: bid.ai_breakdown ? JSON.parse(bid.ai_breakdown) : null,
        }));

        res.json(parsedBids);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/bids/:id/evaluation - Get detailed AI evaluation
router.get("/:id/evaluation", (req: Request, res: Response) => {
    try {
        const bid = db.prepare(`
      SELECT b.*, c.name as contractor_name, c.reputation_score, c.past_projects, 
             c.completion_rate, c.average_rating, t.budget as tender_budget, t.title as tender_title
      FROM bids b 
      JOIN contractors c ON b.contractor_id = c.id
      JOIN tenders t ON b.tender_id = t.id
      WHERE b.id = ?
    `).get(req.params.id) as any;

        if (!bid) return res.status(404).json({ error: "Bid not found" });

        res.json({
            ...bid,
            ai_breakdown: bid.ai_breakdown ? JSON.parse(bid.ai_breakdown) : null,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/bids - Submit bid with AI evaluation
router.post("/", (req: Request, res: Response) => {
    try {
        const { tender_id, contractor_id, bid_amount, proposal, estimated_completion_days, tx_hash, blockchain_bid_id } = req.body;

        if (!tender_id || !contractor_id || !bid_amount) {
            return res.status(400).json({ error: "tender_id, contractor_id, and bid_amount are required" });
        }

        // Get tender
        const tender = db.prepare("SELECT * FROM tenders WHERE id = ?").get(tender_id) as any;
        if (!tender) return res.status(404).json({ error: "Tender not found" });
        if (tender.status !== "open") return res.status(400).json({ error: "Tender is not open for bidding" });

        // Get contractor
        const contractor = db.prepare("SELECT * FROM contractors WHERE id = ?").get(contractor_id) as any;
        if (!contractor) return res.status(404).json({ error: "Contractor not found" });

        // Check for duplicate bid
        const existingBid = db.prepare("SELECT id FROM bids WHERE tender_id = ? AND contractor_id = ?").get(tender_id, contractor_id);
        if (existingBid) return res.status(400).json({ error: "Contractor already has a bid for this tender" });

        // Get all bid amounts for anomaly detection
        const allBids = db.prepare("SELECT bid_amount FROM bids WHERE tender_id = ?").all(tender_id) as any[];
        const allBidAmounts = [...allBids.map((b: any) => b.bid_amount), bid_amount];

        // Run AI evaluation
        const contractorData: ContractorData = {
            reputation_score: contractor.reputation_score,
            past_projects: contractor.past_projects,
            completion_rate: contractor.completion_rate,
            average_rating: contractor.average_rating,
        };
        const bidData: BidData = { bid_amount, estimated_completion_days: estimated_completion_days || 30 };
        const tenderData: TenderData = { budget: tender.budget };

        const aiBreakdown = evaluateBid(contractorData, bidData, tenderData, allBidAmounts);

        // Insert bid
        const result = db.prepare(`
      INSERT INTO bids (tender_id, contractor_id, bid_amount, proposal, estimated_completion_days, ai_score, ai_breakdown, status, tx_hash, blockchain_bid_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'evaluated', ?, ?)
    `).run(
            tender_id, contractor_id, bid_amount,
            proposal || null, estimated_completion_days || null,
            aiBreakdown.final_mcda_score,
            JSON.stringify(aiBreakdown),
            tx_hash || null, blockchain_bid_id || null
        );

        // Audit
        db.prepare(`
      INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details, tx_hash)
      VALUES ('BID', 'bid', ?, ?, ?, ?)
    `).run(
            result.lastInsertRowid,
            contractor.wallet_address || 'system',
            JSON.stringify({ tender_id, bid_amount, ai_score: aiBreakdown.final_mcda_score }),
            tx_hash || null
        );

        const newBid = db.prepare("SELECT * FROM bids WHERE id = ?").get(result.lastInsertRowid) as any;
        res.status(201).json({
            ...newBid,
            ai_breakdown: aiBreakdown,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
