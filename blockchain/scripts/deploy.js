import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  console.log("Starting deployment...");

  const SolarChain = await ethers.getContractFactory("SolarChain");
  const solarChain = await SolarChain.deploy();

  await solarChain.waitForDeployment();

  const contractAddress = await solarChain.getAddress();
  const [deployer] = await ethers.getSigners();

  console.log("\n=================================");
  console.log(`SolarChain deployed to: ${contractAddress}`);
  console.log(`Admin address: ${deployer.address}`);
  console.log("=================================\n");
  console.log("To connect the frontend, copy the ABI from:");
  console.log("blockchain/artifacts/contracts/SolarChain.sol/SolarChain.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
