import { useState } from "react";
import { ethers } from "ethers";
import { addAccount } from "../utils/contract";
import { Wallet, KeyRound, User, CheckCircle } from "lucide-react";

const ImportAccount = () => {
  const [role, setRole] = useState("Buyer");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleImport = (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name || !address || !privateKey) {
      setError("All fields are required");
      return;
    }

    try {
      const formattedName = `${role} - ${name}`;
      addAccount(formattedName, address, privateKey);
      setSuccess(true);
      setName("");
      setAddress("");
      setPrivateKey("");
      setRole("Buyer");
    } catch (err) {
      console.error(err);
      setError("Invalid private key or failed to import account.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Import Custom Account</h1>
        <p className="text-slate-500 mt-2">Add your own Hardhat or custom testnet account locally</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        {success && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 text-sm rounded-lg border border-green-200 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="font-medium">Account imported successfully! You can now select it from the top right menu.</span>
          </div>
        )}
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleImport} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Account Role</label>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 transition-colors bg-white"
              >
                <option value="Buyer">Buyer / Consumer</option>
                <option value="Producer">Producer / Seller</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Display Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-10 w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 transition-colors"
                placeholder="e.g. Test Account 2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Wallet Address (Account ID)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Wallet className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="pl-10 w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 transition-colors font-mono"
                placeholder="0x..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Private Key</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                required
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                className="pl-10 w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 transition-colors font-mono"
                placeholder="0x..."
              />
            </div>
            <p className="text-xs text-amber-600 mt-2 font-medium">
              Warning: Only use testnet/local private keys here. Never import a mainnet private key into a browser!
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-solar-600 hover:bg-solar-700 text-white font-bold py-3.5 rounded-lg transition-colors shadow-sm flex justify-center items-center gap-2"
          >
            Import Account
          </button>
        </form>
      </div>
    </div>
  );
};

export default ImportAccount;
