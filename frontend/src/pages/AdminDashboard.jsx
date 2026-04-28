import { useState, useEffect } from "react";
import { getContract } from "../utils/contract";
import { formatAddress, formatEther } from "../utils/format";
import StatCard from "../components/StatCard";
import { Users, CheckCircle, Zap, Coins, Activity, Check } from "lucide-react";

const AdminDashboard = ({ account }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState(null);
  const [producers, setProducers] = useState([]);
  const [verifyAddress, setVerifyAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const contract = await getContract(account);
      
      const adminAddress = await contract.admin();
      setIsAdmin(account?.toLowerCase() === adminAddress.toLowerCase());

      const s = await contract.getPlatformStats();
      setStats({
        totalProducers: s[0].toString(),
        verified: s[1].toString(),
        energy: s[2].toString(),
        creditsSold: s[3].toString(),
        ethVolume: s[4].toString()
      });

      const [addresses, pData] = await contract.getAllProducers();
      const formattedProducers = addresses.map((addr, i) => ({
        address: addr,
        name: pData[i].name,
        location: pData[i].location,
        verified: pData[i].verified,
        energy: pData[i].totalEnergyGenerated.toString()
      }));
      setProducers(formattedProducers);
      
    } catch (err) {
      console.error(err);
      setError("Failed to load admin data");
    }
  };

  useEffect(() => {
    if (account) loadData();
  }, [account]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const contract = await getContract(account);
      const tx = await contract.verifyProducer(verifyAddress);
      await tx.wait();
      setSuccess("Producer verified successfully!");
      setVerifyAddress("");
      loadData();
    } catch (err) {
      console.error(err);
      setError(err.reason || "Failed to verify producer");
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return <div className="text-center py-20 text-slate-500">Please connect your wallet.</div>;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto mt-20 bg-red-50 border border-red-200 text-red-700 px-6 py-8 rounded-xl text-center">
        <ShieldAlert className="w-12 h-12 mx-auto mb-4 text-red-500" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p>Only the contract administrator can access this dashboard.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Platform overview and producer verification</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard title="Total Producers" value={stats.totalProducers} icon={Users} color="blue" />
          <StatCard title="Verified Producers" value={stats.verified} icon={CheckCircle} color="solar" />
          <StatCard title="Total Energy" value={stats.energy} suffix="kWh" icon={Zap} color="amber" />
          <StatCard title="ETH Volume" value={formatEther(stats.ethVolume)} suffix="ETH" icon={Activity} color="purple" />
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Verify Producer</h3>
            
            {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">{error}</div>}
            {success && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-200">{success}</div>}
            
            <form onSubmit={handleVerify}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">Producer Address</label>
                <input
                  type="text"
                  required
                  value={verifyAddress}
                  onChange={(e) => setVerifyAddress(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                  placeholder="0x..."
                />
              </div>
              <button
                type="submit"
                disabled={loading || !verifyAddress}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify Producer"}
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Registered Producers</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Address</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name / Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Energy (kWh)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {producers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No producers registered yet.</td>
                    </tr>
                  ) : (
                    producers.map((p, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-900">
                          {formatAddress(p.address)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-slate-900">{p.name}</div>
                          <div className="text-sm text-slate-500">{p.location}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                          {p.energy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {p.verified ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              <Check className="w-3.5 h-3.5" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                              Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add missing icon import
import { ShieldAlert } from "lucide-react";

export default AdminDashboard;
