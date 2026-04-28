import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import ProducerDashboard from './pages/ProducerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import Marketplace from './pages/Marketplace';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import ImportAccount from './pages/ImportAccount';

function App() {
  const [account, setAccount] = useState("");

  useEffect(() => {
    // using hardcoded accounts instead of metamask
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans">
        <Navbar account={account} setAccount={setAccount} />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminDashboard account={account} />} />
            <Route path="/producer" element={<ProducerDashboard account={account} />} />
            <Route path="/buyer" element={<BuyerDashboard account={account} />} />
            <Route path="/marketplace" element={<Marketplace account={account} />} />
            <Route path="/transactions" element={<Transactions account={account} />} />
            <Route path="/analytics" element={<Analytics account={account} />} />
            <Route path="/import" element={<ImportAccount />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
