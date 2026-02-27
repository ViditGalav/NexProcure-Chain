import { Router, Request, Response } from "express";
import db from "../database";

const router = Router();

// GET /api/tenders - List all tenders
router.get("/", (req: Request, res: Response) => {
    try {
        const { status } = req.query;
        let query = `
      SELECT t.*, c.name as winner_name 
      FROM tenders t 
      LEFT JOIN contractors c ON t.winner_id = c.id
    `;
        const params: any[] = [];

        if (status && status !== "all") {
            query += " WHERE t.status = ?";
            params.push(status);
        }

        query += " ORDER BY t.created_at DESC";

        const tenders = db.prepare(query).all(...params);
        res.json(tenders);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/tenders/:id - Get tender details
router.get("/:id", (req: Request, res: Response) => {
    try {
        const tender = db.prepare(`
      SELECT t.*, c.name as winner_name 
      FROM tenders t 
      LEFT JOIN contractors c ON t.winner_id = c.id
      WHERE t.id = ?
    `).get(req.params.id);

        if (!tender) {
            return res.status(404).json({ error: "Tender not found" });
        }

        // Get bids for this tender
        const bids = db.prepare(`
      SELECT b.*, c.name as contractor_name, c.wallet_address as contractor_wallet,
             c.reputation_score, c.past_projects, c.completion_rate, c.average_rating
      FROM bids b 
      JOIN contractors c ON b.contractor_id = c.id
      WHERE b.tender_id = ?
      ORDER BY b.ai_score DESC
    `).all(req.params.id);

        res.json({ ...(tender as any), bids });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/tenders - Create new tender
router.post("/", (req: Request, res: Response) => {
    try {
        const { title, description, budget, deadline, requirements, created_by, contract_tx_hash, blockchain_tender_id } = req.body;

        if (!title || !budget || !deadline) {
            return res.status(400).json({ error: "Title, budget, and deadline are required" });
        }

        const result = db.prepare(`
      INSERT INTO tenders (title, description, budget, deadline, requirements, created_by, contract_tx_hash, blockchain_tender_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, budget, deadline, requirements, created_by, contract_tx_hash || null, blockchain_tender_id || null);

        // Log to audit trail
        db.prepare(`
      INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details)
      VALUES ('CREATE', 'tender', ?, ?, ?)
    `).run(result.lastInsertRowid, created_by || 'system', JSON.stringify({ title, budget }));

        const tender = db.prepare("SELECT * FROM tenders WHERE id = ?").get(result.lastInsertRowid);
        res.status(201).json(tender);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/tenders/:id/close - Close tender bidding
router.post("/:id/close", (req: Request, res: Response) => {
    try {
        const tender = db.prepare("SELECT * FROM tenders WHERE id = ?").get(req.params.id) as any;
        if (!tender) return res.status(404).json({ error: "Tender not found" });
        if (tender.status !== "open") return res.status(400).json({ error: "Tender is not open" });

        db.prepare("UPDATE tenders SET status = 'closed' WHERE id = ?").run(req.params.id);

        db.prepare(`
      INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details)
      VALUES ('UPDATE', 'tender', ?, ?, ?)
    `).run(req.params.id, req.body.wallet || 'system', JSON.stringify({ action: 'closed' }));

        res.json({ message: "Tender closed successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/tenders/:id/award - Award tender
router.post("/:id/award", (req: Request, res: Response) => {
    try {
        const { bid_id, wallet, tx_hash } = req.body;
        const tender = db.prepare("SELECT * FROM tenders WHERE id = ?").get(req.params.id) as any;
        if (!tender) return res.status(404).json({ error: "Tender not found" });

        const bid = db.prepare("SELECT * FROM bids WHERE id = ? AND tender_id = ?").get(bid_id, req.params.id) as any;
        if (!bid) return res.status(404).json({ error: "Bid not found" });

        // Update tender
        db.prepare(`
      UPDATE tenders SET status = 'awarded', winner_id = ?, contract_tx_hash = ? WHERE id = ?
    `).run(bid.contractor_id, tx_hash || null, req.params.id);

        // Update winning bid
        db.prepare("UPDATE bids SET status = 'won' WHERE id = ?").run(bid_id);

        // Reject other bids
        db.prepare("UPDATE bids SET status = 'rejected' WHERE tender_id = ? AND id != ?").run(req.params.id, bid_id);

        // Audit
        db.prepare(`
      INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details, tx_hash)
      VALUES ('AWARD', 'tender', ?, ?, ?, ?)
    `).run(req.params.id, wallet || 'system', JSON.stringify({ winner_bid_id: bid_id }), tx_hash || null);

        res.json({ message: "Tender awarded successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
