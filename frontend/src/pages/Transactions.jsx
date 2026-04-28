import { useState, useEffect } from "react";
import { getContract } from "../utils/contract";
import TransactionTable from "../components/TransactionTable";

const Transactions = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTransactions = async () => {
      if (!account) return;
      try {
        const contract = await getContract(account);
        const txs = await contract.getAllTransactions();
        setTransactions(txs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadTransactions();
  }, [account]);

  if (!account) return <div className="text-center py-20 text-slate-500">Please connect your wallet.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Platform Transactions</h1>
        <p className="text-slate-500 mt-1">A transparent, immutable ledger of all solar credit purchases</p>
      </div>

      {loading ? (
        <div className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-solar-600 mx-auto"></div></div>
      ) : (
        <TransactionTable transactions={transactions} />
      )}
    </div>
  );
};

export default Transactions;
