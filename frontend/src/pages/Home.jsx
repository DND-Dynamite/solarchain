import { Link } from "react-router-dom";
import { ShieldCheck, Factory, ShoppingCart, ArrowRight } from "lucide-react";

const Home = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
          Transparent <span className="text-solar-600">Solar Energy</span> Credit Trading
        </h1>
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          SolarChain is an Ethereum-based decentralized application connecting solar energy producers with buyers. Register your solar farm, generate verifiable credits, and trade securely on the blockchain.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {/* Admin Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <ShieldCheck className="w-12 h-12 text-blue-600 mb-6 relative z-10" />
          <h2 className="text-2xl font-bold text-slate-900 mb-3 relative z-10">Admin Portal</h2>
          <p className="text-slate-600 mb-8 relative z-10">
            Verify genuine solar energy producers and monitor platform statistics to ensure network integrity.
          </p>
          <Link to="/admin" className="inline-flex items-center text-blue-600 font-semibold hover:text-blue-700 relative z-10">
            Enter Admin Dashboard <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>

        {/* Producer Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-solar-50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <Factory className="w-12 h-12 text-solar-600 mb-6 relative z-10" />
          <h2 className="text-2xl font-bold text-slate-900 mb-3 relative z-10">Producer Portal</h2>
          <p className="text-slate-600 mb-8 relative z-10">
            Register your facility, record energy generation (kWh), and mint Solar Credits to sell on the marketplace.
          </p>
          <Link to="/producer" className="inline-flex items-center text-solar-600 font-semibold hover:text-solar-700 relative z-10">
            Enter Producer Dashboard <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>

        {/* Buyer Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          <ShoppingCart className="w-12 h-12 text-amber-600 mb-6 relative z-10" />
          <h2 className="text-2xl font-bold text-slate-900 mb-3 relative z-10">Buyer Portal</h2>
          <p className="text-slate-600 mb-8 relative z-10">
            Purchase verified Solar Credits from certified producers using ETH to offset your carbon footprint.
          </p>
          <Link to="/buyer" className="inline-flex items-center text-amber-600 font-semibold hover:text-amber-700 relative z-10">
            Enter Buyer Dashboard <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
