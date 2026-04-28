import { useState, useEffect } from "react";
import { getContract } from "../utils/contract";
import { formatEther } from "../utils/format";
import StatCard from "../components/StatCard";
import { ShoppingCart, Wallet, ArrowRightLeft } from "lucide-react";

const BuyerDashboard = ({ account }) => {
  const [buyer, setBuyer] = useState({ totalCreditsPurchased: "0", totalSpent: "0" });
  
  const loadData = async () => {
    if (!account) return;
    try {
      const contract = await getContract(account);
      const b = await contract.getBuyer(account);
      setBuyer({
        totalCreditsPurchased: b.totalCreditsPurchased.toString(),
        totalSpent: b.totalSpent.toString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [account]);

  if (!account) return <div className="text-center py-20 text-slate-500">Please connect your wallet.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Buyer Dashboard</h1>
        <p className="text-slate-500 mt-1">Track your green energy credit purchases</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <StatCard title="Total Credits Purchased" value={buyer.totalCreditsPurchased} icon={ShoppingCart} color="solar" />
        <StatCard title="Total ETH Spent" value={formatEther(buyer.totalSpent)} suffix="ETH" icon={Wallet} color="amber" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ArrowRightLeft className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">Buy More Credits</h2>
        <p className="text-slate-600 mb-8">
          Browse the marketplace to find verified solar producers and purchase credits to offset your carbon footprint.
        </p>
        <a href="/marketplace" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors">
          Go to Marketplace
        </a>
      </div>
    </div>
  );
};

export default BuyerDashboard;
