import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { formatAddress } from "../utils/format";
import { User, Trash2 } from "lucide-react";
import { ACCOUNTS, getProvider, removeAccount } from "../utils/contract";

const WalletConnect = ({ onConnect, account }) => {
  const [balance, setBalance] = useState("0");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [tick, setTick] = useState(0);

  const fetchBalance = async (address) => {
    try {
      const provider = getProvider();
      const bal = await provider.getBalance(address);
      setBalance(ethers.formatEther(bal));
    } catch (error) {
      console.error("Failed to fetch balance", error);
    }
  };

  const handleSelectAccount = (selectedAccount) => {
    onConnect(selectedAccount.address);
    setDropdownOpen(false);
  };

  const handleDeleteAccount = (e, address) => {
    e.stopPropagation();
    if (removeAccount(address)) {
      setTick(tick + 1);
      if (account?.toLowerCase() === address.toLowerCase()) {
        onConnect("");
      }
    }
  };

  useEffect(() => {
    if (account) {
      fetchBalance(account);
      const interval = setInterval(() => fetchBalance(account), 5000); // Poll for balance updates
      return () => clearInterval(interval);
    }
  }, [account]);

  const activeAccountObj = ACCOUNTS.find(a => a.address.toLowerCase() === account?.toLowerCase());

  return (
    <div className="relative flex items-center gap-4">
      {account ? (
        <div 
          className="flex items-center gap-3 bg-solar-100 border border-solar-300 px-4 py-2 rounded-lg text-solar-900 shadow-sm cursor-pointer hover:bg-solar-200 transition-colors"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <div className="flex flex-col">
            <span className="text-xs text-solar-600 font-semibold uppercase tracking-wider">Role</span>
            <span className="font-mono text-sm font-bold">{activeAccountObj ? activeAccountObj.name : 'Unknown'}</span>
          </div>
          <div className="w-px h-8 bg-solar-300 mx-1"></div>
          <div className="flex flex-col">
            <span className="text-xs text-solar-600 font-semibold uppercase tracking-wider">Balance</span>
            <span className="font-mono text-sm">{Number(balance).toFixed(4)} ETH</span>
          </div>
          <div className="w-px h-8 bg-solar-300 mx-1"></div>
          <div className="flex flex-col">
            <span className="text-xs text-solar-600 font-semibold uppercase tracking-wider">Address</span>
            <span className="font-mono text-sm">{formatAddress(account)}</span>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 bg-solar-600 hover:bg-solar-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
        >
          <User size={18} />
          Select Account
        </button>
      )}

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-50">
          <div className="p-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Switch Account
          </div>
          <div className="flex flex-col">
            {ACCOUNTS.map((acc, index) => (
              <div key={index} className="relative flex group">
                <button
                  onClick={() => handleSelectAccount(acc)}
                  className={`flex-1 flex flex-col text-left px-4 py-3 hover:bg-solar-50 transition-colors ${account?.toLowerCase() === acc.address.toLowerCase() ? 'bg-solar-50 border-l-4 border-solar-500' : 'border-l-4 border-transparent'}`}
                >
                  <span className="font-medium text-slate-900">{acc.name}</span>
                  <span className="text-xs text-slate-500 font-mono mt-1">{formatAddress(acc.address)}</span>
                </button>
                {index >= 3 && (
                  <button
                    onClick={(e) => handleDeleteAccount(e, acc.address)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete Account"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
