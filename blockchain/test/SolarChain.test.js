import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("SolarChain", function () {
  let SolarChain, solarChain, admin, producer1, producer2, buyer1;

  beforeEach(async function () {
    [admin, producer1, producer2, buyer1] = await ethers.getSigners();
    SolarChain = await ethers.getContractFactory("SolarChain");
    solarChain = await SolarChain.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right admin", async function () {
      expect(await solarChain.admin()).to.equal(admin.address);
    });

    it("Should have correct credit price", async function () {
      expect(await solarChain.CREDIT_PRICE()).to.equal(ethers.parseEther("0.001"));
    });
  });

  describe("Producer Registration & Verification", function () {
    it("Should allow a producer to register", async function () {
      await expect(solarChain.connect(producer1).registerProducer("Solar Farm 1", "California"))
        .to.emit(solarChain, "ProducerRegistered")
        .withArgs(producer1.address, "Solar Farm 1", "California");
      
      const p = await solarChain.getProducer(producer1.address);
      expect(p.registered).to.be.true;
      expect(p.verified).to.be.false;
    });

    it("Should reject duplicate registration", async function () {
      await solarChain.connect(producer1).registerProducer("Solar Farm 1", "California");
      await expect(solarChain.connect(producer1).registerProducer("Solar Farm 1", "California"))
        .to.be.revertedWith("Producer already registered");
    });

    it("Should allow admin to verify producer", async function () {
      await solarChain.connect(producer1).registerProducer("Solar Farm 1", "California");
      await expect(solarChain.verifyProducer(producer1.address))
        .to.emit(solarChain, "ProducerVerified")
        .withArgs(producer1.address);
      
      const p = await solarChain.getProducer(producer1.address);
      expect(p.verified).to.be.true;
    });

    it("Should reject non-admin verification", async function () {
      await solarChain.connect(producer1).registerProducer("Solar Farm 1", "California");
      await expect(solarChain.connect(buyer1).verifyProducer(producer1.address))
        .to.be.revertedWith("Only admin can perform this action");
    });
  });

  describe("Energy Recording", function () {
    beforeEach(async function () {
      await solarChain.connect(producer1).registerProducer("Solar Farm 1", "California");
    });

    it("Should allow verified producer to record energy", async function () {
      await solarChain.verifyProducer(producer1.address);
      await expect(solarChain.connect(producer1).recordEnergy(100))
        .to.emit(solarChain, "EnergyRecorded")
        .withArgs(producer1.address, 100, 100);
      
      const p = await solarChain.getProducer(producer1.address);
      expect(p.totalEnergyGenerated).to.equal(100n);
      expect(p.availableCredits).to.equal(100n);
    });

    it("Should reject unverified producer from recording energy", async function () {
      await expect(solarChain.connect(producer1).recordEnergy(100))
        .to.be.revertedWith("Producer is not verified");
    });

    it("Should reject zero kWh", async function () {
      await solarChain.verifyProducer(producer1.address);
      await expect(solarChain.connect(producer1).recordEnergy(0))
        .to.be.revertedWith("Energy amount must be greater than 0");
    });
  });

  describe("Credit Purchasing", function () {
    beforeEach(async function () {
      await solarChain.connect(producer1).registerProducer("Solar Farm 1", "California");
      await solarChain.verifyProducer(producer1.address);
      await solarChain.connect(producer1).recordEnergy(100); // 100 credits available
    });

    it("Should allow buyer to purchase credits successfully", async function () {
      const creditAmount = 50n;
      const ethAmount = ethers.parseEther("0.05"); // 50 * 0.001
      
      await expect(solarChain.connect(buyer1).buyCredits(producer1.address, creditAmount, { value: ethAmount }))
        .to.emit(solarChain, "CreditsPurchased")
        .withArgs(buyer1.address, producer1.address, creditAmount, ethAmount);
      
      const p = await solarChain.getProducer(producer1.address);
      expect(p.availableCredits).to.equal(50n);
      expect(p.totalCreditsSold).to.equal(50n);
      expect(p.totalEarnings).to.equal(ethAmount);

      const b = await solarChain.getBuyer(buyer1.address);
      expect(b.totalCreditsPurchased).to.equal(50n);
      expect(b.totalSpent).to.equal(ethAmount);
    });

    it("Should reject buying more credits than available", async function () {
      const ethAmount = ethers.parseEther("0.2"); // 200 * 0.001
      await expect(solarChain.connect(buyer1).buyCredits(producer1.address, 200, { value: ethAmount }))
        .to.be.revertedWith("Not enough credits available");
    });

    it("Should reject insufficient ETH payment", async function () {
      const ethAmount = ethers.parseEther("0.04"); // wrong price for 50
      await expect(solarChain.connect(buyer1).buyCredits(producer1.address, 50, { value: ethAmount }))
        .to.be.revertedWith("Incorrect ETH amount sent");
    });

    it("Should reject zero credit purchase", async function () {
      await expect(solarChain.connect(buyer1).buyCredits(producer1.address, 0, { value: 0 }))
        .to.be.revertedWith("Credit amount must be greater than 0");
    });
  });

  describe("Platform Statistics", function () {
    it("Should update platform stats correctly", async function () {
      // Register
      await solarChain.connect(producer1).registerProducer("Farm 1", "Loc 1");
      await solarChain.connect(producer2).registerProducer("Farm 2", "Loc 2");
      
      // Verify
      await solarChain.verifyProducer(producer1.address);
      
      // Record Energy
      await solarChain.connect(producer1).recordEnergy(200);

      // Buy
      const ethAmount = ethers.parseEther("0.05");
      await solarChain.connect(buyer1).buyCredits(producer1.address, 50, { value: ethAmount });

      const stats = await solarChain.getPlatformStats();
      expect(stats[0]).to.equal(2n); // total producers
      expect(stats[1]).to.equal(1n); // verified producers
      expect(stats[2]).to.equal(200n); // total energy
      expect(stats[3]).to.equal(50n); // total credits sold
      expect(stats[4]).to.equal(ethAmount); // total eth volume
    });
  });
});
