import { Router } from 'express';

const router = Router();

// Deployment addresses are copied from contracts/scripts/deploy.ts to backend/src/config/deployments.json
let deployments: { contracts?: Record<string, string> } = {};
try {
  deployments = require('../config/deployments.json');
} catch {
  deployments = {};
}

router.get('/status', (_req, res) => {
  res.json({
    paymentToken: deployments.contracts?.PlatformToken ?? null,
    escrowContract: deployments.contracts?.ProcurementOrder ?? null,
    approvalContract: deployments.contracts?.ProcurementApproval ?? null,
  });
});

export default router;

