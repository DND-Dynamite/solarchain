import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  console.log("Deploying SolarChain to simulate a transaction...");
  const SolarChain = await ethers.getContractFactory("SolarChain");
  const solarChain = await SolarChain.deploy();
  await solarChain.waitForDeployment();
  const contractAddress = await solarChain.getAddress();
  
  console.log(`SolarChain deployed to: ${contractAddress}\n`);

  // Get some test accounts
  const [admin, producer, buyer] = await ethers.getSigners();
  
  console.log("Actors:");
  console.log(`- Admin:    ${admin.address}`);
  console.log(`- Producer: ${producer.address}`);
  console.log(`- Buyer:    ${buyer.address}\n`);

  // 1. Register Producer (Sender: Producer)
  console.log("1. Registering Producer...");
  let tx = await solarChain.connect(producer).registerProducer("Alice's Solar Farm", "California");
  await tx.wait();
  console.log("   Producer registered successfully (but unverified).\n");

  // 2. Verify Producer (Sender: Admin)
  console.log("2. Admin verifying Producer...");
  tx = await solarChain.connect(admin).verifyProducer(producer.address);
  await tx.wait();
  console.log("   Producer verified.\n");

  // 3. Record Energy Generation (Sender: Producer)
  console.log("3. Producer recording 100 kWh of energy generated...");
  tx = await solarChain.connect(producer).recordEnergy(100);
  await tx.wait();
  
  let producerData = await solarChain.getProducer(producer.address);
  console.log(`   Producer Credit Balance: ${producerData.availableCredits} Credits\n`);

  // 4. Buy Credits (Sender: Buyer)
  const creditsToBuy = 10;
  const pricePerCredit = await solarChain.CREDIT_PRICE(); // 0.001 ETH
  const totalCost = pricePerCredit * BigInt(creditsToBuy); // 0.01 ETH

  console.log(`4. Buyer is purchasing ${creditsToBuy} Credits from Producer...`);
  console.log(`   Cost: ${ethers.formatEther(totalCost)} ETH`);

  // Record initial balances to show the change
  const producerInitialBal = await ethers.provider.getBalance(producer.address);

  // Execute the purchase
  tx = await solarChain.connect(buyer).buyCredits(producer.address, creditsToBuy, {
    value: totalCost
  });
  await tx.wait();
  console.log("   Transaction Successful!\n");

  // 5. Check Final Results
  console.log("---- FINAL RESULTS ----");
  
  let buyerData = await solarChain.getBuyer(buyer.address);
  console.log(`Buyer Total Credits: ${buyerData.totalCreditsPurchased}`);
  
  producerData = await solarChain.getProducer(producer.address);
  console.log(`Producer Remaining Credits: ${producerData.availableCredits}`);

  const producerFinalBal = await ethers.provider.getBalance(producer.address);
  const ethEarned = producerFinalBal - producerInitialBal;
  console.log(`Producer ETH Earned From Sale: ${ethers.formatEther(ethEarned)} ETH\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
