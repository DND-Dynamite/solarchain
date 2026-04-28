import { useState, useEffect } from "react";
import { getContract } from "../utils/contract";
import { formatEther } from "../utils/format";
import StatCard from "../components/StatCard";
import { Zap, Coins, CheckCircle, Clock, Wallet } from "lucide-react";

const ProducerDashboard = ({ account }) => {
  const [producer, setProducer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [regForm, setRegForm] = useState({ name: "", location: "" });
  const [energyInput, setEnergyInput] = useState("");

  const loadData = async () => {
    if (!account) return;
    try {
      const contract = await getContract(account);
      const p = await contract.getProducer(account);
      
      if (p.registered) {
        setProducer({
          name: p.name,
          location: p.location,
          registered: p.registered,
          verified: p.verified,
          totalEnergy: p.totalEnergyGenerated.toString(),
          availableCredits: p.availableCredits.toString(),
          creditsSold: p.totalCreditsSold.toString(),
          earnings: p.totalEarnings.toString()
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [account]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      const contract = await getContract(account);
      const tx = await contract.registerProducer(regForm.name, regForm.location);
      await tx.wait();
      setSuccess("Successfully registered! Please wait for admin verification.");
      loadData();
    } catch (err) {
      console.error(err);
      setError(err.reason || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRecordEnergy = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      const contract = await getContract(account);
      const tx = await contract.recordEnergy(energyInput);
      await tx.wait();
      setSuccess(`Successfully recorded ${energyInput} kWh and minted credits.`);
      setEnergyInput("");
      loadData();
    } catch (err) {
      console.error(err);
      setError(err.reason || "Failed to record energy");
    } finally {
      setLoading(false);
    }
  };

  if (!account) return <div className="text-center py-20 text-slate-500">Please connect your wallet.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Producer Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage your solar facility and energy credits</p>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 font-medium">{error}</div>}
      {success && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 font-medium">{success}</div>}

      {!producer ? (
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Register Solar Facility</h2>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Facility Name</label>
              <input
                type="text"
                required
                value={regForm.name}
                onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 outline-none"
                placeholder="e.g., Sunshine Farms"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                required
                value={regForm.location}
                onChange={(e) => setRegForm({...regForm, location: e.target.value})}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 outline-none"
                placeholder="e.g., California, USA"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-solar-600 hover:bg-solar-700 text-white font-medium py-2.5 rounded-lg transition-colors mt-2"
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{producer.name}</h3>
                <p className="text-slate-500">{producer.location}</p>
              </div>
              <div>
                {producer.verified ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
                    <CheckCircle className="w-4 h-4" /> Verified Producer
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200">
                    <Clock className="w-4 h-4" /> Pending Admin Verification
                  </span>
                )}
              </div>
            </div>

            <StatCard title="Total Energy Generated" value={producer.totalEnergy} suffix="kWh" icon={Zap} color="solar" />
            <StatCard title="Available Credits" value={producer.availableCredits} icon={Coins} color="blue" />
            <StatCard title="Credits Sold" value={producer.creditsSold} icon={CheckCircle} color="purple" />
            <StatCard title="Total Earnings" value={formatEther(producer.earnings)} suffix="ETH" icon={Wallet} color="amber" />
          </div>

          <div className="max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Record Energy</h2>
            <p className="text-sm text-slate-500 mb-6">1 kWh generated = 1 Solar Credit minted</p>
            
            <form onSubmit={handleRecordEnergy} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Energy Amount (kWh)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    required
                    value={energyInput}
                    onChange={(e) => setEnergyInput(e.target.value)}
                    disabled={!producer.verified}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-solar-500 focus:border-solar-500 outline-none disabled:bg-slate-100 disabled:text-slate-500"
                    placeholder="Enter kWh"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500 font-medium">
                    kWh
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !producer.verified || !energyInput}
                className="w-full bg-solar-600 hover:bg-solar-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
              >
                {loading ? "Recording..." : producer.verified ? "Record & Mint Credits" : "Verification Required"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default ProducerDashboard;
