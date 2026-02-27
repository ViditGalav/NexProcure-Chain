import { Router, Request, Response } from "express";
import db from "../database";

const router = Router();

// GET /api/dashboard/stats
router.get("/stats", (req: Request, res: Response) => {
    try {
        const totalTenders = db.prepare("SELECT COUNT(*) as count FROM tenders").get() as any;
        const totalContractors = db.prepare("SELECT COUNT(*) as count FROM contractors").get() as any;
        const totalBids = db.prepare("SELECT COUNT(*) as count FROM bids").get() as any;
        const awardedTenders = db.prepare("SELECT COUNT(*) as count FROM tenders WHERE status = 'awarded'").get() as any;
        const openTenders = db.prepare("SELECT COUNT(*) as count FROM tenders WHERE status = 'open'").get() as any;
        const totalBudget = db.prepare("SELECT COALESCE(SUM(budget), 0) as total FROM tenders").get() as any;
        const avgAiScore = db.prepare("SELECT COALESCE(AVG(ai_score), 0) as avg FROM bids WHERE ai_score IS NOT NULL").get() as any;

        // Bids per tender for chart
        const bidsPerTender = db.prepare(`
      SELECT t.title, COUNT(b.id) as bid_count 
      FROM tenders t 
      LEFT JOIN bids b ON t.id = b.tender_id 
      GROUP BY t.id 
      ORDER BY t.id
    `).all();

        // Tender status distribution
        const statusDistribution = db.prepare(`
      SELECT status, COUNT(*) as count 
      FROM tenders 
      GROUP BY status
    `).all();

        // Recent activity
        const recentActivity = db.prepare(`
      SELECT * FROM audit_trail 
      ORDER BY timestamp DESC 
      LIMIT 10
    `).all();

        res.json({
            totalTenders: totalTenders.count,
            totalContractors: totalContractors.count,
            totalBids: totalBids.count,
            awardedTenders: awardedTenders.count,
            openTenders: openTenders.count,
            totalBudget: totalBudget.total,
            avgAiScore: Math.round(avgAiScore.avg * 100) / 100,
            bidsPerTender,
            statusDistribution,
            recentActivity,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
