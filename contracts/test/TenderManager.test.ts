import { expect } from "chai";
import { ethers } from "hardhat";
import { TenderManager } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("TenderManager", function () {
    let tenderManager: TenderManager;
    let owner: SignerWithAddress;
    let user1: SignerWithAddress;
    let user2: SignerWithAddress;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();
        const TenderManagerFactory = await ethers.getContractFactory("TenderManager");
        tenderManager = await TenderManagerFactory.deploy();
        await tenderManager.waitForDeployment();
    });

    describe("Creating Tenders", function () {
        it("should create a tender with correct details", async function () {
            const tx = await tenderManager.connect(user1).createTender(
                "City Park Renovation",
                "Renovate the central city park",
                ethers.parseEther("250000"),
                Math.floor(Date.now() / 1000) + 86400 * 30,
                "Must have 5+ years experience"
            );

            const receipt = await tx.wait();
            const tender = await tenderManager.getTender(1);

            expect(tender.title).to.equal("City Park Renovation");
            expect(tender.creator).to.equal(user1.address);
            expect(tender.status).to.equal(0); // Open
        });

        it("should increment tender count", async function () {
            await tenderManager.createTender("Tender 1", "Desc 1", 1000, 9999999999, "Req 1");
            await tenderManager.createTender("Tender 2", "Desc 2", 2000, 9999999999, "Req 2");

            expect(await tenderManager.tenderCount()).to.equal(2);
        });

        it("should emit TenderCreated event", async function () {
            await expect(
                tenderManager.connect(user1).createTender("Test", "Desc", 1000, 9999999999, "Req")
            )
                .to.emit(tenderManager, "TenderCreated")
                .withArgs(1, "Test", 1000, user1.address);
        });
    });

    describe("Closing Tenders", function () {
        beforeEach(async function () {
            await tenderManager.connect(user1).createTender("Test", "Desc", 1000, 9999999999, "Req");
        });

        it("should allow creator to close tender", async function () {
            await tenderManager.connect(user1).closeTender(1);
            const tender = await tenderManager.getTender(1);
            expect(tender.status).to.equal(1); // Closed
        });

        it("should not allow non-creator to close tender", async function () {
            await expect(
                tenderManager.connect(user2).closeTender(1)
            ).to.be.revertedWith("Only tender creator can close");
        });

        it("should not allow closing already closed tender", async function () {
            await tenderManager.connect(user1).closeTender(1);
            await expect(
                tenderManager.connect(user1).closeTender(1)
            ).to.be.revertedWith("Tender is not open");
        });
    });

    describe("Awarding Tenders", function () {
        beforeEach(async function () {
            await tenderManager.connect(user1).createTender("Test", "Desc", 1000, 9999999999, "Req");
        });

        it("should allow creator to award tender", async function () {
            await tenderManager.connect(user1).awardTender(1, user2.address);
            const tender = await tenderManager.getTender(1);
            expect(tender.status).to.equal(2); // Awarded
            expect(tender.winner).to.equal(user2.address);
        });

        it("should emit TenderAwarded event", async function () {
            await expect(
                tenderManager.connect(user1).awardTender(1, user2.address)
            )
                .to.emit(tenderManager, "TenderAwarded")
                .withArgs(1, user2.address, user1.address);
        });

        it("should not allow non-creator to award tender", async function () {
            await expect(
                tenderManager.connect(user2).awardTender(1, user2.address)
            ).to.be.revertedWith("Only tender creator can award");
        });
    });

    describe("Query Functions", function () {
        it("should return all tender IDs", async function () {
            await tenderManager.createTender("T1", "D1", 1000, 9999999999, "R1");
            await tenderManager.createTender("T2", "D2", 2000, 9999999999, "R2");
            await tenderManager.createTender("T3", "D3", 3000, 9999999999, "R3");

            const ids = await tenderManager.getAllTenderIds();
            expect(ids.length).to.equal(3);
        });

        it("should revert for non-existent tender", async function () {
            await expect(tenderManager.getTender(999)).to.be.revertedWith("Tender does not exist");
        });
    });
});
