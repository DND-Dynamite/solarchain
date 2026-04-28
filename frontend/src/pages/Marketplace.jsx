import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { getContract } from "../utils/contract";
import { formatAddress } from "../utils/format";
import { ShoppingCart, CheckCircle, Search } from "lucide-react";

const Marketplace = ({ account }) => {
  const [producers, setProducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyLoading, setBuyLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [selectedProducer, setSelectedProducer] = useState(null);
  const [creditAmount, setCreditAmount] = useState("");

  const loadProducers = async () => {
    try {
      const contract = await getContract(account);
      const [addresses, pData] = await contract.getAllProducers();
      
      const verifiedProducers = addresses
        .map((addr, i) => ({
          address: addr,
          name: pData[i].name,
          location: pData[i].location,
          verified: pData[i].verified,
          availableCredits: pData[i].availableCredits.toString()
        }))
        .filter(p => p.verified && Number(p.availableCredits) > 0);
        
      setProducers(verifiedProducers);
    } catch (err) {
      console.error(err);
      setError("Failed to load marketplace");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (account) loadProducers();
  }, [account]);

  const handleBuy = async (e) => {
    e.preventDefault();
    if (!selectedProducer || !creditAmount) return;
    
    setError(""); setSuccess(""); setBuyLoading(true);
    try {
      const contract = await getContract(account);
      const pricePerCredit = await contract.CREDIT_PRICE();
      const totalEth = pricePerCredit * BigInt(creditAmount);
      
      const tx = await contract.buyCredits(selectedProducer.address, creditAmount, { value: totalEth });
      await tx.wait();
      
      setSuccess(`Successfully purchased ${creditAmount} credits from ${selectedProducer.name}!`);
      setSelectedProducer(null);
      setCreditAmount("");
      loadProducers();
    } catch (err) {
      console.error(err);
      setError(err.reason || "Purchase failed");
    } finally {
      setBuyLoading(false);
    }
  };

  if (!account) return <div className="text-center py-20 text-slate-500">Please connect your wallet.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Marketplace</h1>
          <p className="text-slate-500 mt-1">Purchase verified Solar Credits from certified producers</p>
        </div>
        <div className="text-right">
          <span className="text-sm text-slate-500">Current Price</span>
          <div className="text-xl font-bold text-solar-600">0.001 ETH <span className="text-sm font-normal text-slate-500">/ Credit</span></div>
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 font-medium">{error}</div>}
      {success && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 font-medium">{success}</div>}

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {loading ? (
            <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-solar-600 mx-auto"></div></div>
          ) : producers.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-1">No Credits Available</h3>
              <p className="text-slate-500">There are currently no verified producers with available credits.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {producers.map((p, i) => (
                <div key={i} className={`bg-white rounded-xl border p-6 transition-all cursor-pointer ${selectedProducer?.address === p.address ? 'border-solar-500 ring-2 ring-solar-200 shadow-md' : 'border-slate-200 shadow-sm hover:border-solar-300 hover:shadow-md'}`} onClick={() => setSelectedProducer(p)}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                      <p className="text-sm text-slate-500">{p.location}</p>
                    </div>
                    <CheckCircle className="text-green-500 w-5 h-5" />
                  </div>
                  <div className="mb-4">
                    <span className="text-sm text-slate-500">Provider Address</span>
                    <div className="font-mono text-sm text-slate-700 bg-slate-50 p-2 rounded mt-1">{formatAddress(p.address)}</div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                    <span className="text-slate-600 font-medium">Available</span>
                    <span className="text-2xl font-bold text-solar-600">{p.availableCredits}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-solar-600" />
              Purchase Summary
            </h3>

            {!selectedProducer ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                Select a producer from the marketplace to buy credits.
              </div>
            ) : (
              <form onSubmit={handleBuy} className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-4">
                  <div className="text-sm text-slate-500 mb-1">Selected Producer</div>
                  <div className="font-medium text-slate-900">{selectedProducer.name}</div>
                  <div className="text-xs text-slate-500 mt-1">Available: {selectedProducer.availableCredits} Credits</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Amount to Buy</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedProducer.availableCredits}
                    required
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 outline-none"
                    placeholder="Enter amount"
                  />
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-600">Price per credit</span>
                    <span className="font-medium">0.001 ETH</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold text-slate-900">
                    <span>Total Cost</span>
                    <span>{creditAmount ? (Number(creditAmount) * 0.001).toFixed(3) : "0.000"} ETH</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={buyLoading || !creditAmount || Number(creditAmount) > Number(selectedProducer.availableCredits)}
                  className="w-full bg-solar-600 hover:bg-solar-700 disabled:bg-slate-300 text-white font-medium py-3 rounded-lg transition-colors mt-4"
                >
                  {buyLoading ? "Processing..." : "Confirm Purchase"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
