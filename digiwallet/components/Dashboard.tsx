import React, { useState, useEffect } from 'react';
import { Shield } from './Icons';
import {
    getUser,
    addIncome,
    addTransaction,
    getSubscriptions,
    getHealthScore,
    type UserProfile,
    type IncomeResponse,
    type TransactionResponse,
    type Subscription,
    type HealthScoreResponse,
} from '../api';

const USER_ID = "demo_user";

// ─── Mini Components (ApexBank Theme) ─────────────────────────────

const StatCard = ({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
        <p className="text-sm font-bold text-[#64748b] uppercase tracking-wider mb-2">{label}</p>
        <p className={`text-2xl font-bold ${accent ? 'text-[#c5a059]' : 'text-[#0a192f]'}`}>{value}</p>
    </div>
);

const Badge = ({ type }: { type: string }) => {
    const colors: Record<string, string> = {
        PROCEED: "bg-emerald-100 text-emerald-700 border-emerald-200",
        CAUTION: "bg-amber-100 text-amber-700 border-amber-200",
        BLOCK: "bg-red-100 text-red-700 border-red-200",
    };
    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${colors[type] || colors.PROCEED}`}>
            {type}
        </span>
    );
};

// ─── Dashboard ────────────────────────────────────────────────────

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
    // State
    const [user, setUser] = useState<UserProfile | null>(null);
    const [incomeAmount, setIncomeAmount] = useState("");
    const [incomeResult, setIncomeResult] = useState<IncomeResponse | null>(null);
    const [txnAmount, setTxnAmount] = useState("");
    const [txnCategory, setTxnCategory] = useState("general");
    const [txnMerchant, setTxnMerchant] = useState("");
    const [txnResult, setTxnResult] = useState<TransactionResponse | null>(null);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [healthScore, setHealthScore] = useState<HealthScoreResponse | null>(null);
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [error, setError] = useState("");

    // Fetch user on mount
    useEffect(() => {
        fetchUser();
    }, []);

    const fetchUser = async () => {
        try {
            const u = await getUser(USER_ID);
            setUser(u);
        } catch { setError("Could not connect to backend. Make sure FastAPI is running on port 8000."); }
    };

    const handleAddIncome = async () => {
        if (!incomeAmount || parseFloat(incomeAmount) <= 0) return;
        setLoading(l => ({ ...l, income: true }));
        setError("");
        try {
            const res = await addIncome(USER_ID, parseFloat(incomeAmount));
            setIncomeResult(res);
            setIncomeAmount("");
            await fetchUser();
            await refreshHealthScore();
        } catch (e: any) { setError(e.message); }
        setLoading(l => ({ ...l, income: false }));
    };

    const handleAddTransaction = async () => {
        if (!txnAmount || parseFloat(txnAmount) <= 0) return;
        setLoading(l => ({ ...l, txn: true }));
        setError("");
        try {
            const res = await addTransaction(USER_ID, parseFloat(txnAmount), txnCategory, txnMerchant || "Unknown");
            setTxnResult(res);
            setTxnAmount("");
            setTxnMerchant("");
            await fetchUser();
            await refreshHealthScore();
            await refreshSubscriptions();
        } catch (e: any) { setError(e.message); }
        setLoading(l => ({ ...l, txn: false }));
    };

    const refreshSubscriptions = async () => {
        setLoading(l => ({ ...l, subs: true }));
        try {
            const res = await getSubscriptions(USER_ID);
            setSubscriptions(res.subscriptions);
        } catch { /* silent */ }
        setLoading(l => ({ ...l, subs: false }));
    };

    const refreshHealthScore = async () => {
        setLoading(l => ({ ...l, health: true }));
        try {
            const res = await getHealthScore(USER_ID);
            setHealthScore(res);
        } catch { /* silent */ }
        setLoading(l => ({ ...l, health: false }));
    };

    const riskColor = (score: number) => score >= 60 ? "text-red-500" : score >= 30 ? "text-amber-500" : "text-emerald-500";
    const healthColor = (score: number) => score >= 70 ? "text-emerald-500" : score >= 40 ? "text-amber-500" : "text-red-500";

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            {/* Nav */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center gap-2">
                            <div className="bg-[#0a192f] p-1.5 rounded-lg">
                                <Shield className="w-6 h-6 text-[#c5a059]" />
                            </div>
                            <span className="text-2xl font-bold text-[#0a192f]">Apex<span className="text-[#c5a059]">Bank</span></span>
                        </div>
                        <div className="flex items-center gap-6">
                            <span className="hidden sm:block text-sm font-medium text-[#64748b]">Welcome, Demo User</span>
                            <button
                                onClick={onLogout}
                                className="px-5 py-2.5 rounded-lg font-medium transition-all duration-200 border border-[#c5a059]/30 text-[#c5a059] hover:bg-[#c5a059]/10"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="pt-28 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Error Banner */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium flex items-center justify-between">
                        <span>{error}</span>
                        <button onClick={() => setError("")} className="text-red-400 hover:text-red-600 font-bold">✕</button>
                    </div>
                )}

                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold text-[#0a192f] mb-2">Financial <span className="text-[#c5a059]">Dashboard</span></h1>
                    <p className="text-[#64748b] text-lg">AI-powered insights for smarter money management</p>
                </div>

                {/* ─── Bucket Balances ─── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    <StatCard label="Tax Reserve" value={`$${(user?.tax_balance || 0).toLocaleString()}`} />
                    <StatCard label="Emergency Fund" value={`$${(user?.emergency_balance || 0).toLocaleString()}`} />
                    <StatCard label="Investments" value={`$${(user?.investment_balance || 0).toLocaleString()}`} accent />
                    <StatCard label="Spending" value={`$${(user?.spend_balance || 0).toLocaleString()}`} />
                </div>

                <div className="grid lg:grid-cols-2 gap-8 mb-10">
                    {/* ─── Add Income ─── */}
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-[#0a192f] mb-1">Smart Tax Bucket</h2>
                        <p className="text-sm text-[#64748b] mb-6">Add income to automatically split into tax, emergency, investment, and spending buckets.</p>
                        <div className="flex gap-3 mb-4">
                            <input
                                type="number"
                                placeholder="Enter monthly income"
                                value={incomeAmount}
                                onChange={(e) => setIncomeAmount(e.target.value)}
                                className="flex-1 px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all"
                            />
                            <button
                                onClick={handleAddIncome}
                                disabled={loading.income}
                                className="px-6 py-4 rounded-xl font-medium transition-all duration-200 bg-[#c5a059] hover:bg-[#b38e4a] text-[#0a192f] shadow-lg disabled:opacity-50"
                            >
                                {loading.income ? "..." : "Add"}
                            </button>
                        </div>
                        {incomeResult && (
                            <div className="mt-4 space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                        <p className="text-xs text-[#64748b] font-bold uppercase">Tax (20%)</p>
                                        <p className="text-lg font-bold text-[#0a192f]">+${incomeResult.split_breakdown.tax}</p>
                                    </div>
                                    <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                        <p className="text-xs text-[#64748b] font-bold uppercase">Emergency (10%)</p>
                                        <p className="text-lg font-bold text-[#0a192f]">+${incomeResult.split_breakdown.emergency}</p>
                                    </div>
                                    <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                        <p className="text-xs text-[#64748b] font-bold uppercase">Investment (15%)</p>
                                        <p className="text-lg font-bold text-[#c5a059]">+${incomeResult.split_breakdown.investment}</p>
                                    </div>
                                    <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                        <p className="text-xs text-[#64748b] font-bold uppercase">Spending (55%)</p>
                                        <p className="text-lg font-bold text-[#0a192f]">+${incomeResult.split_breakdown.spend}</p>
                                    </div>
                                </div>
                                <div className="bg-[#0a192f] p-4 rounded-xl">
                                    <p className="text-xs text-[#c5a059] font-bold uppercase mb-1">🤖 AI Advice</p>
                                    <p className="text-sm text-gray-300 leading-relaxed">{incomeResult.ai_bucket_advice}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ─── Transaction Simulator ─── */}
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-[#0a192f] mb-1">AI Financial Guardian</h2>
                        <p className="text-sm text-[#64748b] mb-6">Simulate a transaction to see AI risk analysis in real time.</p>
                        <div className="space-y-3 mb-4">
                            <input
                                type="number"
                                placeholder="Transaction amount"
                                value={txnAmount}
                                onChange={(e) => setTxnAmount(e.target.value)}
                                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all"
                            />
                            <div className="flex gap-3">
                                <select
                                    value={txnCategory}
                                    onChange={(e) => setTxnCategory(e.target.value)}
                                    className="flex-1 px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all appearance-none"
                                >
                                    <option value="general">General</option>
                                    <option value="groceries">Groceries</option>
                                    <option value="shopping">Shopping</option>
                                    <option value="entertainment">Entertainment</option>
                                    <option value="utilities">Utilities</option>
                                    <option value="dining">Dining</option>
                                    <option value="transport">Transport</option>
                                    <option value="luxury">Luxury</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Merchant"
                                    value={txnMerchant}
                                    onChange={(e) => setTxnMerchant(e.target.value)}
                                    className="flex-1 px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all"
                                />
                            </div>
                            <button
                                onClick={handleAddTransaction}
                                disabled={loading.txn}
                                className="w-full px-6 py-4 rounded-xl font-medium transition-all duration-200 bg-[#0a192f] hover:bg-[#0d2240] text-white shadow-lg disabled:opacity-50"
                            >
                                {loading.txn ? "Analyzing..." : "Simulate Transaction"}
                            </button>
                        </div>
                        {txnResult && (
                            <div className="mt-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-[#64748b] font-bold uppercase">Risk Score</p>
                                        <p className={`text-3xl font-bold ${riskColor(txnResult.risk_score)}`}>{txnResult.risk_score}/100</p>
                                    </div>
                                    <Badge type={txnResult.ai_recommendation} />
                                </div>
                                {txnResult.should_block && (
                                    <div className="bg-red-50 border border-red-200 p-3 rounded-xl">
                                        <p className="text-sm text-red-700 font-medium">⛔ Transaction blocked by AI Guardian</p>
                                    </div>
                                )}
                                <div className="bg-[#0a192f] p-4 rounded-xl">
                                    <p className="text-xs text-[#c5a059] font-bold uppercase mb-1">🤖 AI Analysis</p>
                                    <p className="text-sm text-gray-300 leading-relaxed">{txnResult.ai_explanation}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* ─── Health Score ─── */}
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-[#0a192f]">Financial Health</h2>
                                <p className="text-sm text-[#64748b]">AI-powered financial wellness score</p>
                            </div>
                            <button
                                onClick={refreshHealthScore}
                                disabled={loading.health}
                                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#c5a059]/30 text-[#c5a059] hover:bg-[#c5a059]/10 transition-all disabled:opacity-50"
                            >
                                {loading.health ? "..." : "Refresh"}
                            </button>
                        </div>
                        {healthScore ? (
                            <div className="space-y-4">
                                <div className="text-center py-4">
                                    <p className={`text-6xl font-bold ${healthColor(healthScore.health_score)}`}>{healthScore.health_score}</p>
                                    <p className="text-sm text-[#64748b] mt-1">out of 100</p>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-3">
                                    <div
                                        className={`h-3 rounded-full transition-all duration-700 ${healthScore.health_score >= 70 ? 'bg-emerald-500' : healthScore.health_score >= 40 ? 'bg-amber-500' : 'bg-red-500'
                                            }`}
                                        style={{ width: `${healthScore.health_score}%` }}
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-3 mt-4">
                                    <div className="text-center p-3 bg-[#f1f5f9] rounded-xl">
                                        <p className="text-lg font-bold text-[#0a192f]">{healthScore.breakdown.high_risk_transactions}</p>
                                        <p className="text-xs text-[#64748b]">High Risk</p>
                                    </div>
                                    <div className="text-center p-3 bg-[#f1f5f9] rounded-xl">
                                        <p className="text-lg font-bold text-[#0a192f]">{healthScore.breakdown.subscription_count}</p>
                                        <p className="text-xs text-[#64748b]">Subscriptions</p>
                                    </div>
                                    <div className="text-center p-3 bg-[#f1f5f9] rounded-xl">
                                        <p className="text-lg font-bold text-[#c5a059]">{(healthScore.breakdown.savings_ratio * 100).toFixed(1)}%</p>
                                        <p className="text-xs text-[#64748b]">Savings</p>
                                    </div>
                                </div>
                                <div className="bg-[#0a192f] p-4 rounded-xl">
                                    <p className="text-xs text-[#c5a059] font-bold uppercase mb-1">🤖 AI Improvements</p>
                                    <p className="text-sm text-gray-300 leading-relaxed">{healthScore.ai_advice}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-[#64748b]">
                                <p className="text-sm">Click "Refresh" to calculate your health score</p>
                            </div>
                        )}
                    </div>

                    {/* ─── Subscriptions ─── */}
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-[#0a192f]">Subscription Detector</h2>
                                <p className="text-sm text-[#64748b]">AI-detected recurring payments</p>
                            </div>
                            <button
                                onClick={refreshSubscriptions}
                                disabled={loading.subs}
                                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#c5a059]/30 text-[#c5a059] hover:bg-[#c5a059]/10 transition-all disabled:opacity-50"
                            >
                                {loading.subs ? "..." : "Scan"}
                            </button>
                        </div>
                        {subscriptions.length > 0 ? (
                            <div className="space-y-3">
                                {subscriptions.map((sub, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-[#f1f5f9] rounded-xl hover:bg-gray-100 transition-colors">
                                        <div className="flex-1">
                                            <p className="font-bold text-[#0a192f]">{sub.merchant}</p>
                                            <p className="text-xs text-[#64748b] mt-0.5">{sub.reason}</p>
                                        </div>
                                        <p className="text-lg font-bold text-[#c5a059]">${sub.amount}</p>
                                    </div>
                                ))}
                                <div className="pt-2 border-t border-gray-100">
                                    <p className="text-sm text-[#64748b]">
                                        Total: <span className="font-bold text-[#0a192f]">${subscriptions.reduce((s, sub) => s + sub.amount, 0).toFixed(2)}/mo</span>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-[#64748b]">
                                <p className="text-4xl mb-3">🔍</p>
                                <p className="text-sm">Click "Scan" to detect subscriptions from your transactions</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
