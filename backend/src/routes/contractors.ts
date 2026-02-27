import { Router, Request, Response } from "express";
import db from "../database";

const router = Router();

// GET /api/contractors - List all contractors
router.get("/", (req: Request, res: Response) => {
    try {
        const contractors = db.prepare("SELECT * FROM contractors ORDER BY reputation_score DESC").all();
        res.json(contractors);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/contractors/:id - Get contractor details
router.get("/:id", (req: Request, res: Response) => {
    try {
        const contractor = db.prepare("SELECT * FROM contractors WHERE id = ?").get(req.params.id);
        if (!contractor) return res.status(404).json({ error: "Contractor not found" });

        // Get bid history
        const bids = db.prepare(`
      SELECT b.*, t.title as tender_title 
      FROM bids b 
      JOIN tenders t ON b.tender_id = t.id
      WHERE b.contractor_id = ?
      ORDER BY b.submitted_at DESC
    `).all(req.params.id);

        res.json({ ...(contractor as any), bids });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/contractors - Register contractor
router.post("/", (req: Request, res: Response) => {
    try {
        const { wallet_address, name, email, phone, company_registration, reputation_score, past_projects, completion_rate, average_rating } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: "Name and email are required" });
        }

        const result = db.prepare(`
      INSERT INTO contractors (wallet_address, name, email, phone, company_registration, reputation_score, past_projects, completion_rate, average_rating)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            wallet_address || null, name, email, phone || null,
            company_registration || null,
            reputation_score || 5.0,
            past_projects || 0,
            completion_rate || 100.0,
            average_rating || 5.0
        );

        // Audit
        db.prepare(`
      INSERT INTO audit_trail (action, entity_type, entity_id, user_wallet, details)
      VALUES ('CREATE', 'contractor', ?, ?, ?)
    `).run(result.lastInsertRowid, wallet_address || 'system', JSON.stringify({ name, email }));

        const contractor = db.prepare("SELECT * FROM contractors WHERE id = ?").get(result.lastInsertRowid);
        res.status(201).json(contractor);
    } catch (error: any) {
        if (error.message?.includes("UNIQUE constraint")) {
            return res.status(400).json({ error: "Email or wallet address already registered" });
        }
        res.status(500).json({ error: error.message });
    }
});

export default router;
