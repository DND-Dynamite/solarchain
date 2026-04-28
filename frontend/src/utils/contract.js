import { ethers } from "ethers";
import SolarChainArtifact from "../abi/SolarChain.json";

// The deployed contract address (User should update this after deployment)
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

let storedAccounts = [];
try {
  const local = localStorage.getItem('customAccounts');
  if (local) storedAccounts = JSON.parse(local);
} catch (e) {}

export const ACCOUNTS = [
  { name: "Admin", address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80" },
  { name: "Producer", address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d" },
  { name: "Buyer", address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", privateKey: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a" },
  ...storedAccounts
];

export const addAccount = (name, address, privateKey) => {
  const newAcc = { name, address, privateKey };
  ACCOUNTS.push(newAcc);
  
  const existing = JSON.parse(localStorage.getItem('customAccounts') || '[]');
  existing.push(newAcc);
  localStorage.setItem('customAccounts', JSON.stringify(existing));
};

export const removeAccount = (address) => {
  const index = ACCOUNTS.findIndex(a => a.address.toLowerCase() === address.toLowerCase());
  if (index >= 3) {
    ACCOUNTS.splice(index, 1);
    
    let existing = JSON.parse(localStorage.getItem('customAccounts') || '[]');
    existing = existing.filter(a => a.address.toLowerCase() !== address.toLowerCase());
    localStorage.setItem('customAccounts', JSON.stringify(existing));
    return true;
  }
  return false;
};

export const getContract = async (accountAddress) => {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  let signer;
  if (accountAddress) {
    const account = ACCOUNTS.find(a => a.address.toLowerCase() === accountAddress.toLowerCase());
    if (account) {
      signer = new ethers.Wallet(account.privateKey, provider);
    }
  }
  
  if (!signer) {
    const fallbackSigner = await provider.getSigner();
    signer = fallbackSigner;
  }
  
  return new ethers.Contract(CONTRACT_ADDRESS, SolarChainArtifact.abi, signer);
};

export const getProvider = () => {
  return new ethers.JsonRpcProvider("http://127.0.0.1:8545");
};
