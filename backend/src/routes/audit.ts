import { Router, Request, Response } from "express";
import db from "../database";

const router = Router();

// GET /api/audit-trail - Get audit trail entries (paginated)
router.get("/", (req: Request, res: Response) => {
    try {
        const { entity_type, wallet, page = "1", limit = "50" } = req.query;
        const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

        let query = "SELECT * FROM audit_trail";
        const conditions: string[] = [];
        const params: any[] = [];

        if (entity_type && entity_type !== "all") {
            conditions.push("entity_type = ?");
            params.push(entity_type);
        }
        if (wallet) {
            conditions.push("user_wallet = ?");
            params.push(wallet);
        }

        if (conditions.length > 0) {
            query += " WHERE " + conditions.join(" AND ");
        }
        query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
        params.push(parseInt(limit as string), offset);

        const entries = db.prepare(query).all(...params);
        const total = db.prepare(
            `SELECT COUNT(*) as count FROM audit_trail${conditions.length > 0 ? " WHERE " + conditions.join(" AND ") : ""}`
        ).get(...params.slice(0, conditions.length)) as any;

        // Parse details JSON
        const parsedEntries = (entries as any[]).map(entry => ({
            ...entry,
            details: entry.details ? JSON.parse(entry.details) : null,
        }));

        res.json({
            entries: parsedEntries,
            total: total.count,
            page: parseInt(page as string),
            limit: parseInt(limit as string),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/audit-trail/verify - Verify audit trail integrity
router.get("/verify", (req: Request, res: Response) => {
    try {
        const entries = db.prepare("SELECT * FROM audit_trail ORDER BY id ASC").all() as any[];

        let isValid = true;
        const issues: string[] = [];

        for (let i = 0; i < entries.length; i++) {
            if (!entries[i].action || !entries[i].entity_type || !entries[i].entity_id) {
                isValid = false;
                issues.push(`Entry ${entries[i].id}: Missing required fields`);
            }
        }

        res.json({
            isValid,
            totalEntries: entries.length,
            issues,
            verifiedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
