import { useState, useEffect } from "react";
import { ArrowLeft, Wallet, TrendingUp, TrendingDown, Loader2, RefreshCw, Plus } from "lucide-react";
import { walletAPI, paymentAPI } from "@/services/api";

interface MyWalletProps {
  onBack: () => void;
}

export function MyWallet({ onBack }: MyWalletProps) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "credit" | "debit">("all");
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [addAmount, setAddAmount] = useState("");
  const [addingMoney, setAddingMoney] = useState(false);

  useEffect(() => { fetchWallet(); }, []);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await walletAPI.get();
      if (response.data.success) {
        setBalance(response.data.balance);
        setTransactions(response.data.transactions || []);
      }
    } catch (err: any) {
      setError("Failed to load wallet.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async () => {
    const amount = parseInt(addAmount);
    console.log('🔵 Add Money clicked, amount:', amount);
    
    if (!amount || amount < 10) {
      alert("Minimum topup amount is ₹10");
      return;
    }

    try {
      setAddingMoney(true);
      console.log('🔵 Calling paymentAPI.createOrder with:', { isWalletTopup: true, topupAmount: amount });
      
      // Use same payment flow as booking
      const response = await paymentAPI.createOrder({
        isWalletTopup: true,
        topupAmount: amount
      });
      
      console.log('🔵 Response received:', response.data);
      
      if (response.data.success && response.data.checkoutUrl) {
        console.log('🔵 Redirecting to:', response.data.checkoutUrl);
        // Redirect to NIDHI (same as booking flow)
        window.location.href = response.data.checkoutUrl;
      } else {
        console.error('🔴 No checkout URL in response');
        alert("Failed to get checkout URL");
      }
    } catch (err: any) {
      console.error('🔴 Error caught:', err);
      console.error('🔴 Error response:', err.response);
      alert(err.response?.data?.message || err.message || "Failed to initiate topup");
    } finally {
      setAddingMoney(false);
    }
  };

  const filtered = transactions.filter((t) => filter === "all" || t.type === filter);

  const totalCredit = transactions.filter(t => t.type === "credit" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const totalDebit = transactions.filter(t => t.type === "debit" && t.status === "completed").reduce((s, t) => s + t.amount, 0);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-gray-600 hover:text-primary transition">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Wallet</h1>
              <p className="text-sm text-gray-500">KMH Wallet balance & history</p>
            </div>
          </div>
          <button onClick={fetchWallet} className="text-gray-500 hover:text-primary transition" title="Refresh">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <div className="text-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-600">Loading wallet...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm text-center">
            {error}
            <button onClick={fetchWallet} className="block mx-auto mt-2 text-primary underline">Retry</button>
          </div>
        ) : (
          <>
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-primary to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white/80 text-sm">KMH Wallet Balance</p>
                  <p className="text-4xl font-bold">₹{balance.toLocaleString("en-IN")}</p>
                </div>
                <button
                  onClick={() => setShowAddMoney(true)}
                  className="px-4 py-2 bg-white text-primary rounded-lg hover:bg-white/90 transition flex items-center gap-2 font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Money
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-300" />
                  <div>
                    <p className="text-white/70 text-xs">Total Added</p>
                    <p className="text-white font-semibold">₹{totalCredit.toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-300" />
                  <div>
                    <p className="text-white/70 text-xs">Total Spent</p>
                    <p className="text-white font-semibold">₹{totalDebit.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Transaction History */}
            <div className="bg-white rounded-2xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Transaction History</h3>
                <span className="text-sm text-gray-500">{filtered.length} transactions</span>
              </div>

              <div className="flex gap-2 mb-5 p-1 bg-gray-100 rounded-lg">
                {(["all", "credit", "debit"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`flex-1 py-1.5 rounded-md text-sm font-medium capitalize transition ${
                      filter === f ? "bg-white shadow text-primary" : "text-gray-600 hover:text-gray-900"
                    }`}>
                    {f === "all" ? `All (${transactions.length})` : f === "credit" ? "Added" : "Spent"}
                  </button>
                ))}
              </div>

              {filtered.length === 0 ? (
                <div className="text-center py-12">
                  <Wallet className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No transactions yet</p>
                  <p className="text-gray-400 text-sm mt-1">Add money to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((txn, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        txn.type === "credit" ? "bg-green-100" : "bg-red-100"
                      }`}>
                        {txn.type === "credit"
                          ? <TrendingUp className="w-5 h-5 text-green-600" />
                          : <TrendingDown className="w-5 h-5 text-red-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{txn.description}</p>
                        {txn.reference && <p className="text-xs text-gray-400 mt-0.5">{txn.reference}</p>}
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(txn.createdAt)}</p>
                      </div>
                      <div className={`text-base font-bold flex-shrink-0 ${
                        txn.type === "credit" ? "text-green-600" : "text-red-600"
                      }`}>
                        {txn.type === "credit" ? "+" : "-"}₹{txn.amount.toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add Money Modal */}
      {showAddMoney && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Add Money to Wallet</h3>
            <p className="text-sm text-gray-600 mb-4">Add money via NIDHI Payment Gateway</p>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Amount (₹)</label>
              <input
                type="number"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="Enter amount (min ₹10)"
                min="10"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>

            <div className="flex gap-2 mb-4">
              {[100, 500, 1000, 2000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setAddAmount(amt.toString())}
                  className="flex-1 py-2 border border-primary text-primary hover:bg-primary hover:text-white rounded-lg transition text-sm font-medium"
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowAddMoney(false); setAddAmount(""); }}
                className="flex-1 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMoney}
                disabled={addingMoney || !addAmount || parseInt(addAmount) < 10}
                className="flex-1 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition font-medium flex items-center justify-center gap-2 disabled:bg-gray-300"
              >
                {addingMoney ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add Money
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
