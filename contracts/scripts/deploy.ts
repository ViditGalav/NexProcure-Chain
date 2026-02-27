import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
    console.log("🚀 Deploying Blockchain Tender Allocation System contracts...\n");

    const [deployer, approver1, approver2, auditor] = await ethers.getSigners();
    console.log("📍 Deploying with account:", deployer.address);
    console.log("💰 Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

    // Deploy TenderManager
    console.log("1️⃣  Deploying TenderManager...");
    const TenderManager = await ethers.getContractFactory("TenderManager");
    const tenderManager = await TenderManager.deploy();
    await tenderManager.waitForDeployment();
    const tenderManagerAddress = await tenderManager.getAddress();
    console.log("   ✅ TenderManager deployed to:", tenderManagerAddress);

    // Deploy BidManager (needs TenderManager address)
    console.log("2️⃣  Deploying BidManager...");
    const BidManager = await ethers.getContractFactory("BidManager");
    const bidManager = await BidManager.deploy(tenderManagerAddress);
    await bidManager.waitForDeployment();
    const bidManagerAddress = await bidManager.getAddress();
    console.log("   ✅ BidManager deployed to:", bidManagerAddress);

    // Deploy AuditTrail
    console.log("3️⃣  Deploying AuditTrail...");
    const AuditTrail = await ethers.getContractFactory("AuditTrail");
    const auditTrail = await AuditTrail.deploy();
    await auditTrail.waitForDeployment();
    const auditTrailAddress = await auditTrail.getAddress();
    console.log("   ✅ AuditTrail deployed to:", auditTrailAddress);

    // Deploy ReputationSystem
    console.log("4️⃣  Deploying ReputationSystem...");
    const ReputationSystem = await ethers.getContractFactory("ReputationSystem");
    const reputationSystem = await ReputationSystem.deploy();
    await reputationSystem.waitForDeployment();
    const reputationSystemAddress = await reputationSystem.getAddress();
    console.log("   ✅ ReputationSystem deployed to:", reputationSystemAddress);

    // Deploy PlatformToken (payment token)
    console.log("5️⃣  Deploying PlatformToken...");
    const PlatformToken = await ethers.getContractFactory("PlatformToken");
    const platformToken = await PlatformToken.deploy();
    await platformToken.waitForDeployment();
    const platformTokenAddress = await platformToken.getAddress();
    console.log("   ✅ PlatformToken deployed to:", platformTokenAddress);

    // Deploy ProcurementOrder (escrow, uses PlatformToken)
    console.log("6️⃣  Deploying ProcurementOrder (escrow)...");
    const ProcurementOrder = await ethers.getContractFactory("ProcurementOrder");
    const procurementOrder = await ProcurementOrder.deploy(platformTokenAddress);
    await procurementOrder.waitForDeployment();
    const procurementOrderAddress = await procurementOrder.getAddress();
    console.log("   ✅ ProcurementOrder deployed to:", procurementOrderAddress);

    // Deploy ProcurementApproval (internal contract workflow)
    console.log("7️⃣  Deploying ProcurementApproval (internal contracts)...");
    const approversList = [approver1.address, approver2.address];
    const auditorsList = [auditor.address];
    const ProcurementApproval = await ethers.getContractFactory("ProcurementApproval");
    const procurementApproval = await ProcurementApproval.deploy(approversList, auditorsList);
    await procurementApproval.waitForDeployment();
    const procurementApprovalAddress = await procurementApproval.getAddress();
    console.log("   ✅ ProcurementApproval deployed to:", procurementApprovalAddress);

    // Deploy ContractApproval (generic multi-sig)
    console.log("8️⃣  Deploying ContractApproval (multi-signer)...");
    const ContractApproval = await ethers.getContractFactory("ContractApproval");
    const contractApproval = await ContractApproval.deploy([deployer.address]);
    await contractApproval.waitForDeployment();
    const contractApprovalAddress = await contractApproval.getAddress();
    console.log("   ✅ ContractApproval deployed to:", contractApprovalAddress);

    console.log("\n🎉 All contracts deployed successfully!\n");

    // Save deployment addresses
    const deploymentInfo = {
        network: "localhost",
        chainId: 31337,
        contracts: {
            TenderManager: tenderManagerAddress,
            BidManager: bidManagerAddress,
            AuditTrail: auditTrailAddress,
            ReputationSystem: reputationSystemAddress,
            PlatformToken: platformTokenAddress,
            ProcurementOrder: procurementOrderAddress,
            ProcurementApproval: procurementApprovalAddress,
            ContractApproval: contractApprovalAddress,
        },
        deployer: deployer.address,
        deployedAt: new Date().toISOString(),
    };

    // Write deployment info to JSON
    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }
    fs.writeFileSync(
        path.join(deploymentsDir, "localhost.json"),
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("📄 Deployment info saved to deployments/localhost.json");

    // Copy ABIs to frontend
    const frontendAbiDir = path.join(__dirname, "..", "..", "frontend", "src", "utils", "abis");
    if (!fs.existsSync(frontendAbiDir)) {
        fs.mkdirSync(frontendAbiDir, { recursive: true });
    }

    const contractNames = [
        "TenderManager",
        "BidManager",
        "AuditTrail",
        "ReputationSystem",
        "PlatformToken",
        "ProcurementOrder",
        "ProcurementApproval",
        "ContractApproval",
    ];
    for (const name of contractNames) {
        const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", `${name}.sol`, `${name}.json`);
        if (fs.existsSync(artifactPath)) {
            const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
            fs.writeFileSync(
                path.join(frontendAbiDir, `${name}.json`),
                JSON.stringify({ abi: artifact.abi }, null, 2)
            );
            console.log(`📋 ABI for ${name} copied to frontend`);
        }
    }

    // Copy deployment addresses to frontend
    fs.writeFileSync(
        path.join(frontendAbiDir, "deployments.json"),
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("📋 Deployment addresses copied to frontend");

    // Also copy to backend
    const backendConfigDir = path.join(__dirname, "..", "..", "backend", "src", "config");
    if (!fs.existsSync(backendConfigDir)) {
        fs.mkdirSync(backendConfigDir, { recursive: true });
    }
    fs.writeFileSync(
        path.join(backendConfigDir, "deployments.json"),
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("📋 Deployment addresses copied to backend");

    console.log("\n✨ Setup complete! You can now start the backend and frontend.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
