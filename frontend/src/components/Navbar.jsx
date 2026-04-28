import { Link, useLocation } from "react-router-dom";
import WalletConnect from "./WalletConnect";
import { Sun } from "lucide-react";

const Navbar = ({ account, setAccount }) => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? "text-solar-600 bg-solar-50 font-semibold" : "text-slate-600 hover:text-solar-600 hover:bg-solar-50";
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex items-center gap-2">
              <Sun className="h-8 w-8 text-solar-500" />
              <span className="font-bold text-xl tracking-tight text-slate-900">Solar<span className="text-solar-600">Chain</span></span>
            </Link>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-2 sm:items-center">
              <Link to="/admin" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/admin')}`}>Admin</Link>
              <Link to="/producer" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/producer')}`}>Producer</Link>
              <Link to="/buyer" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/buyer')}`}>Buyer</Link>
              <Link to="/marketplace" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/marketplace')}`}>Marketplace</Link>
              <Link to="/transactions" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/transactions')}`}>Transactions</Link>
              <Link to="/analytics" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/analytics')}`}>Analytics</Link>
              <Link to="/import" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/import')}`}>Import Account</Link>
            </div>
          </div>
          <div className="flex items-center">
            <WalletConnect account={account} onConnect={setAccount} />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
