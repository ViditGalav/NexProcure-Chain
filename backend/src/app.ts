import express from "express";
import cors from "cors";
import morgan from "morgan";
import { initializeDatabase } from "./database";
import dashboardRoutes from "./routes/dashboard";
import tenderRoutes from "./routes/tenders";
import contractorRoutes from "./routes/contractors";
import bidRoutes from "./routes/bids";
import auditRoutes from "./routes/audit";
import escrowRoutes from "./routes/escrow";
import db from "./database";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/tenders", tenderRoutes);
app.use("/api/contractors", contractorRoutes);
app.use("/api/bids", bidRoutes);
app.use("/api/audit-trail", auditRoutes);
app.use("/api/escrow", escrowRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Blockchain stats
app.get("/api/blockchain/stats", (req, res) => {
    try {
        const contracts = db.prepare("SELECT * FROM smart_contracts").all();
        const blocks = db.prepare("SELECT COUNT(*) as count FROM blockchain_blocks").get() as any;
        const auditEntries = db.prepare("SELECT COUNT(*) as count FROM audit_trail").get() as any;

        res.json({
            deployedContracts: contracts,
            totalBlocks: blocks?.count || 0,
            totalAuditEntries: auditEntries?.count || 0,
            chainValid: true,
            network: "Hardhat Localhost",
            chainId: 31337,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("❌ Server Error:", err);
    res.status(500).json({ error: "Internal server error" });
});

// Initialize database then start server
async function start() {
    await initializeDatabase();

    app.listen(PORT, () => {
        console.log(`\n🚀 Blockchain Tender System Backend`);
        console.log(`   Server running on http://localhost:${PORT}`);
        console.log(`   API Base: http://localhost:${PORT}/api`);
        console.log(`   Health: http://localhost:${PORT}/api/health\n`);
    });
}

start().catch(err => {
    console.error("Failed to start server:", err);
    process.exit(1);
});

export default app;
