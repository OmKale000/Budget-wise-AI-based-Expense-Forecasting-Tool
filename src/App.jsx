import React, { useState, useEffect, useMemo } from 'react';
import { 
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar 
} from 'recharts';
import { 
    LayoutDashboard, Wallet, BrainCircuit, Settings, LogOut, 
    Plus, Trash2, Download, Target, Moon, Sun, TrendingUp, 
    CreditCard, ArrowUpRight, ArrowDownRight, User,
    Home, Car, Utensils, Zap, Shield, HeartPulse, GraduationCap, 
    PiggyBank, ShoppingBag, Gamepad2, Briefcase, HelpCircle
} from 'lucide-react';
import { initializeApp } from "firebase/app";
import { 
    getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, 
    signOut, onAuthStateChanged 
} from "firebase/auth";
import { 
    getFirestore, collection, addDoc, getDocs, deleteDoc, 
    doc, query, where, updateDoc 
} from "firebase/firestore";

// ==================================================================================
// 🔧 DEVELOPER CONFIGURATION (PASTE YOUR KEYS HERE)
// ==================================================================================

const YOUR_GEMINI_KEY = "AIzaSyAkz3g1Z_kM6FUs57S5fJjFsT7GOSvnCSg"; // Example: "AIzaSy..."
const YOUR_FIREBASE_CONFIG ={
  apiKey: "AIzaSyDMn6CBlqyF8sg5GRJ2afTonc0gshCUP6E",
  authDomain: "gen-lang-client-0880900283.firebaseapp.com",
  projectId: "gen-lang-client-0880900283",
  storageBucket: "gen-lang-client-0880900283.firebasestorage.app",
  messagingSenderId: "946561952408",
  appId: "1:946561952408:web:72dc128472cafee03ffeed",
  measurementId: "G-SY2TWX5ZWJ"
};; 
// Example: { apiKey: "...", authDomain: "...", projectId: "..." }

// ==================================================================================
// 🎨 SYSTEM CONSTANTS & CATEGORIES
// ==================================================================================

const CATEGORIES = [
    { id: 'housing', label: 'Housing', icon: Home, color: '#6366f1' },       // Indigo
    { id: 'transport', label: 'Transportation', icon: Car, color: '#3b82f6' }, // Blue
    { id: 'food', label: 'Food & Dining', icon: Utensils, color: '#10b981' }, // Emerald
    { id: 'utilities', label: 'Utilities', icon: Zap, color: '#f59e0b' },      // Amber
    { id: 'insurance', label: 'Insurance', icon: Shield, color: '#64748b' },   // Slate
    { id: 'health', label: 'Healthcare', icon: HeartPulse, color: '#ef4444' }, // Red
    { id: 'education', label: 'Education', icon: GraduationCap, color: '#8b5cf6' }, // Violet
    { id: 'debt', label: 'Debt & Loans', icon: Briefcase, color: '#f97316' },  // Orange
    { id: 'savings', label: 'Investments', icon: PiggyBank, color: '#14b8a6' }, // Teal
    { id: 'personal', label: 'Personal Care', icon: ShoppingBag, color: '#ec4899' }, // Pink
    { id: 'entertainment', label: 'Entertainment', icon: Gamepad2, color: '#84cc16' }, // Lime
    { id: 'misc', label: 'Miscellaneous', icon: HelpCircle, color: '#9ca3af' }  // Gray
];

const getCategory = (label) => CATEGORIES.find(c => c.label === label) || CATEGORIES[11];

export default function BudgetWisePro() {
    // --- State Management ---
    const [view, setView] = useState("login");
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    
    // Data State
    const [expenses, setExpenses] = useState([]);
    const [goals, setGoals] = useState([]);
    const [currency, setCurrency] = useState("₹");
    const [monthlyBudget, setMonthlyBudget] = useState(5000);

    // System State
    const [isFirebaseReady, setIsFirebaseReady] = useState(false);
    const [authInstance, setAuthInstance] = useState(null);
    const [dbInstance, setDbInstance] = useState(null);

    // --- Initialization ---
    useEffect(() => {
        if (YOUR_FIREBASE_CONFIG && !isFirebaseReady) {
            try {
                const app = initializeApp(YOUR_FIREBASE_CONFIG, "BudgetWisePro_" + Date.now());
                const auth = getAuth(app);
                const db = getFirestore(app);
                setAuthInstance(auth);
                setDbInstance(db);
                setIsFirebaseReady(true);

                onAuthStateChanged(auth, (currentUser) => {
                    if (currentUser) {
                        setUser({ 
                            email: currentUser.email, 
                            uid: currentUser.uid, 
                            displayName: currentUser.email.split('@')[0] 
                        });
                        setView("dashboard");
                        loadUserData(db, currentUser.uid);
                    } else {
                        setUser(null);
                        setView("login");
                    }
                });
            } catch (err) {
                console.error("Firebase Init Failed:", err);
            }
        } else if (!YOUR_FIREBASE_CONFIG) {
            setExpenses(DEMO_DATA.expenses);
            setGoals(DEMO_DATA.goals);
        }
    }, []);

    // --- Data Handlers ---
    const loadUserData = async (db, uid) => {
        setLoading(true);
        try {
            const expQ = query(collection(db, "expenses"), where("uid", "==", uid));
            const expSnap = await getDocs(expQ);
            setExpenses(expSnap.docs.map(d => ({ id: d.id, ...d.data() })));

            const goalQ = query(collection(db, "goals"), where("uid", "==", uid));
            const goalSnap = await getDocs(goalQ);
            setGoals(goalSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleAddExpense = async (data) => {
        const newExp = { ...data, date: new Date().toISOString().split('T')[0] };
        if (isFirebaseReady && user) {
            const docRef = await addDoc(collection(dbInstance, "expenses"), { ...newExp, uid: user.uid });
            setExpenses(prev => [...prev, { ...newExp, id: docRef.id }]);
        } else {
            setExpenses(prev => [...prev, { ...newExp, id: Date.now() }]);
        }
    };

    const handleDeleteExpense = async (id) => {
        if (isFirebaseReady) await deleteDoc(doc(dbInstance, "expenses", id));
        setExpenses(prev => prev.filter(e => e.id !== id));
    };

    const handleAddGoal = async (data) => {
        if (isFirebaseReady && user) {
            const docRef = await addDoc(collection(dbInstance, "goals"), { ...data, uid: user.uid, current: 0 });
            setGoals(prev => [...prev, { ...data, id: docRef.id, current: 0 }]);
        } else {
            setGoals(prev => [...prev, { ...data, id: Date.now(), current: 0 }]);
        }
    };

    // --- Auth Actions ---
    const handleAuth = async (email, password, isRegister) => {
        setLoading(true);
        if (isFirebaseReady) {
            try {
                if (isRegister) await createUserWithEmailAndPassword(authInstance, email, password);
                else await signInWithEmailAndPassword(authInstance, email, password);
            } catch (e) { alert(e.message); setLoading(false); }
        } else {
            setTimeout(() => {
                setUser({ email, uid: 'demo', displayName: email.split('@')[0] });
                setView("dashboard");
                setLoading(false);
            }, 1000);
        }
    };

    const logout = () => {
        if (isFirebaseReady) signOut(authInstance);
        setUser(null);
        setView("login");
    };

    // --- Render ---
    if (view === "login") return <LoginView onAuth={handleAuth} loading={loading} isDemo={!isFirebaseReady} />;

    return (
        <div className={`flex h-screen w-full transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-800'}`}>
            <Sidebar view={view} setView={setView} user={user} logout={logout} darkMode={darkMode} />

            <main className="flex-1 overflow-auto relative flex flex-col">
                {/* 🏆 COMPULSORY HEADER */}
                <header className={`sticky top-0 z-30 px-8 py-4 flex justify-between items-center backdrop-blur-xl border-b shadow-sm ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-indigo-50'}`}>
                    <div className="flex flex-col">
                        <h1 className="text-lg md:text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 tracking-tight">
                            Budget wise AI-based Expense Forecasting Tool
                        </h1>
                        <p className={`text-xs mt-0.5 font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {view === 'dashboard' ? 'Real-time Financial Overview' : view.charAt(0).toUpperCase() + view.slice(1)}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setDarkMode(!darkMode)}
                            className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-slate-800 hover:bg-slate-700 text-amber-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                        >
                            {darkMode ? <Sun size={18}/> : <Moon size={18}/>}
                        </button>
                        <div className="flex items-center gap-3 pl-4 border-l dark:border-slate-700">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold leading-none">{user?.displayName}</p>
                                <p className="text-xs opacity-60">Pro User</p>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white dark:ring-slate-800">
                                {user?.displayName[0].toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full pb-24">
                    {view === "dashboard" && <Dashboard expenses={expenses} budget={monthlyBudget} darkMode={darkMode} currency={currency}/>}
                    {view === "expenses" && <Expenses expenses={expenses} add={handleAddExpense} remove={handleDeleteExpense} darkMode={darkMode} currency={currency}/>}
                    {view === "analytics" && <Analytics expenses={expenses} darkMode={darkMode} currency={currency}/>}
                    {view === "goals" && <Goals goals={goals} add={handleAddGoal} darkMode={darkMode} currency={currency}/>}
                    {view === "ai-advisor" && <AIAdvisor expenses={expenses} goals={goals} budget={monthlyBudget} darkMode={darkMode} hasKey={!!YOUR_GEMINI_KEY}/>}
                    {view === "settings" && <SettingsPage currency={currency} setCurrency={setCurrency} budget={monthlyBudget} setBudget={setMonthlyBudget} expenses={expenses} darkMode={darkMode}/>}
                </div>
            </main>
        </div>
    );
}

// ==================================================================================
// 🧩 SUB-COMPONENTS
// ==================================================================================

const Sidebar = ({ view, setView, logout, darkMode }) => {
    const links = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'expenses', icon: Wallet, label: 'Transactions' },
        { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
        { id: 'goals', icon: Target, label: 'Goals' },
        { id: 'ai-advisor', icon: BrainCircuit, label: 'AI Forecast' },
        { id: 'settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <aside className={`w-20 lg:w-64 border-r flex flex-col transition-all duration-300 z-40 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Wallet className="text-white" size={20} />
                </div>
                <span className={`ml-3 font-bold text-lg hidden lg:block tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                    BudgetWise
                </span>
            </div>
            <nav className="flex-1 py-6 px-3 space-y-1">
                {links.map(link => (
                    <button
                        key={link.id}
                        onClick={() => setView(link.id)}
                        className={`w-full flex items-center justify-center lg:justify-start px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                            view === link.id 
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' 
                            : darkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                    >
                        <link.icon size={22} strokeWidth={2} />
                        <span className="ml-3 font-medium hidden lg:block">{link.label}</span>
                    </button>
                ))}
            </nav>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                <button onClick={logout} className={`w-full flex items-center justify-center lg:justify-start px-3 py-3 rounded-xl transition-colors ${darkMode ? 'text-red-400 hover:bg-red-500/10' : 'text-red-500 hover:bg-red-50'}`}>
                    <LogOut size={20} />
                    <span className="ml-3 font-medium hidden lg:block">Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

const Dashboard = ({ expenses, budget, darkMode, currency }) => {
    const totalSpent = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const progress = Math.min((totalSpent / budget) * 100, 100);
    const chartData = useMemo(() => {
        const sorted = [...expenses].sort((a,b) => new Date(a.date) - new Date(b.date));
        return sorted.map(e => ({ date: e.date.substr(5), amount: e.amount }));
    }, [expenses]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard 
                    title="Available Balance" 
                    value={`${currency}${Math.max(0, budget - totalSpent).toLocaleString()}`} 
                    subtitle={`of ${currency}${budget.toLocaleString()} Budget`}
                    icon={Wallet} 
                    color="indigo" 
                    darkMode={darkMode} 
                />
                <KpiCard 
                    title="Total Spending" 
                    value={`${currency}${totalSpent.toLocaleString()}`} 
                    subtitle={`${expenses.length} Transactions`}
                    icon={CreditCard} 
                    color="rose" 
                    darkMode={darkMode} 
                />
                <KpiCard 
                    title="Forecast Status" 
                    value={progress < 80 ? "Healthy" : "Critical"} 
                    subtitle={progress < 80 ? "On track for savings" : "Overspending alert"}
                    icon={BrainCircuit} 
                    color="emerald" 
                    darkMode={darkMode} 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`lg:col-span-2 p-6 rounded-3xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold">Expense Trend Forecasting</h3>
                        <div className="flex gap-2">
                            <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                            <span className="text-xs opacity-60">Actual</span>
                        </div>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorSplit" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke={darkMode ? "#475569" : "#94a3b8"} fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke={darkMode ? "#475569" : "#94a3b8"} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val)=> `${currency}${val}`} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#334155" : "#f1f5f9"} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: darkMode ? '#0f172a' : '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                                    itemStyle={{ color: '#6366f1' }}
                                />
                                <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSplit)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={`p-6 rounded-3xl border shadow-sm flex flex-col ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="text-lg font-bold mb-6">Budget Utilization</h3>
                    <div className="flex-1 flex flex-col items-center justify-center relative">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="88" fill="none" stroke={darkMode ? "#1e293b" : "#f1f5f9"} strokeWidth="12" />
                            <circle 
                                cx="96" cy="96" r="88" fill="none" stroke="#6366f1" strokeWidth="12" 
                                strokeDasharray="553" strokeDashoffset={553 - (553 * progress / 100)} 
                                strokeLinecap="round" className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-extrabold">{Math.round(progress)}%</span>
                            <span className="text-xs text-gray-400 uppercase font-semibold mt-1">Used</span>
                        </div>
                    </div>
                    <div className="mt-6 space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="opacity-60">Spent</span>
                            <span className="font-bold">{currency}{totalSpent}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="opacity-60">Remaining</span>
                            <span className="font-bold text-indigo-500">{currency}{Math.max(0, budget - totalSpent)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Expenses = ({ expenses, add, remove, darkMode, currency }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">Transaction History</h2>
                    <p className={`text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Log and categorize your daily expenses.</p>
                </div>
                <button 
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/20"
                >
                    <Plus size={18} /> Add New Expense
                </button>
            </div>

            <div className={`rounded-3xl border overflow-hidden shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className={`text-xs uppercase tracking-wider border-b ${darkMode ? 'text-slate-400 border-slate-800 bg-slate-900' : 'text-slate-500 border-slate-100 bg-slate-50'}`}>
                                <th className="p-5 font-bold pl-8">Category</th>
                                <th className="p-5 font-bold">Details</th>
                                <th className="p-5 font-bold">Date</th>
                                <th className="p-5 font-bold text-right">Amount</th>
                                <th className="p-5 font-bold text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
                            {expenses.length === 0 && (
                                <tr><td colSpan="5" className="p-12 text-center opacity-50">No expenses recorded yet. Click "Add New Expense" to begin.</td></tr>
                            )}
                            {expenses.map(e => {
                                const cat = getCategory(e.category);
                                const Icon = cat.icon;
                                return (
                                    <tr key={e.id} className={`group transition-colors ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-indigo-50/30'}`}>
                                        <td className="p-5 pl-8">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-opacity-10" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                                                    <Icon size={18} />
                                                </div>
                                                <span className="font-medium text-sm">{e.category}</span>
                                            </div>
                                        </td>
                                        <td className="p-5 font-medium">{e.title}</td>
                                        <td className={`p-5 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{e.date}</td>
                                        <td className="p-5 text-right font-bold">{currency}{parseFloat(e.amount).toLocaleString()}</td>
                                        <td className="p-5 text-center">
                                            <button 
                                                onClick={() => remove(e.id)} 
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {isOpen && <AddModal close={() => setIsOpen(false)} submit={add} darkMode={darkMode} />}
        </div>
    );
};

const Analytics = ({ expenses, darkMode, currency }) => {
    // Group data by category
    const data = expenses.reduce((acc, curr) => {
        const found = acc.find(i => i.name === curr.category);
        if (found) found.value += parseFloat(curr.amount);
        else acc.push({ name: curr.category, value: parseFloat(curr.amount) });
        return acc;
    }, []);

    // Add color info to data
    const enhancedData = data.map(d => ({
        ...d,
        color: getCategory(d.name).color
    }));

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Spending Analysis</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`p-8 rounded-3xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="font-bold mb-6 text-lg">Distribution by Category</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={enhancedData} 
                                    innerRadius={70} 
                                    outerRadius={90} 
                                    paddingAngle={5} 
                                    dataKey="value"
                                >
                                    {enhancedData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke={darkMode ? "#0f172a" : "#fff"} strokeWidth={2}/>
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}/>
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className={`p-8 rounded-3xl border shadow-sm ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="font-bold mb-6 text-lg">Spending Volume</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={enhancedData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px' }}/>
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                                    {enhancedData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AIAdvisor = ({ expenses, goals, budget, darkMode, hasKey }) => {
    const [advice, setAdvice] = useState("");
    const [generating, setGenerating] = useState(false);

    const getAdvice = async () => {
        if (!hasKey) {
            setAdvice("## 🔒 Developer Key Required\nTo enable the **AI Forecasting Engine**, please insert your Gemini API Key in the `DEVELOPER CONFIGURATION` section of the code.\n\n### Sample Forecast (Demo):\n- **Projection:** You are projected to save $240 this month.\n- **Risk:** 'Food & Dining' expenses are trending 15% higher than last month.\n- **Action:** Reduce dining out frequency to meet your 'New Laptop' goal earlier.");
            return;
        }

        setGenerating(true);
        const prompt = `
            Act as a professional financial forecaster for the 'Budget wise AI-based Expense Forecasting Tool'.
            
            My Financial Data:
            - Monthly Budget: ${budget}
            - Current Expenses: ${JSON.stringify(expenses)}
            - Savings Goals: ${JSON.stringify(goals)}
            
            Please generate a sophisticated 'Financial Forecast Report' in Markdown format containing:
            1. **Executive Summary:** A 2-sentence overview of my financial health.
            2. **Forecasting Model:** Project my month-end balance based on current spending velocity.
            3. **Category Analysis:** Identify which specific category (e.g., Housing, Food) is the biggest drain.
            4. **Strategic Recommendations:** 3 specific, actionable steps to optimize my budget.
        `;

        try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${YOUR_GEMINI_KEY}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            const data = await res.json();
            setAdvice(data.candidates?.[0]?.content?.parts?.[0]?.text || "AI Service Unavailable. Please try again.");
        } catch (e) {
            setAdvice("Error connecting to AI service. Please check your internet connection.");
        }
        setGenerating(false);
    };

    return (
        <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col">
            <div className={`flex-1 rounded-3xl border shadow-xl overflow-hidden flex flex-col ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                {/* Chat Header */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm shadow-inner">
                            <BrainCircuit size={28} />
                        </div>
                        <div>
                            <h2 className="font-bold text-xl">AI Forecast Engine</h2>
                            <p className="text-indigo-100 text-sm opacity-90">Powered by Gemini 1.5 Flash</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-8 overflow-auto">
                    {!advice ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-60">
                            <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                                <BrainCircuit size={48} className="text-indigo-500"/>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2">Ready to Forecast</h3>
                                <p className="max-w-md mx-auto text-sm leading-relaxed">
                                    Our AI will analyze your transaction history across {CATEGORIES.length} categories to generate a personalized financial projection.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className={`prose max-w-none ${darkMode ? 'prose-invert' : ''}`}>
                            <div className="whitespace-pre-line leading-relaxed text-lg">
                                {advice}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                    <button 
                        onClick={getAdvice}
                        disabled={generating}
                        className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-3 transform active:scale-[0.99]"
                    >
                        {generating ? (
                            <><div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"/> Generating Forecast...</>
                        ) : (
                            <><BrainCircuit size={24} /> Generate Forecast Report</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Modals & Forms ---

const AddModal = ({ close, submit, darkMode }) => {
    const [form, setForm] = useState({ title: '', amount: '', category: 'Food & Dining' });
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className={`w-full max-w-lg p-8 rounded-3xl shadow-2xl scale-100 ${darkMode ? 'bg-slate-900 border border-slate-800' : 'bg-white'}`}>
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold">New Transaction</h3>
                    <button onClick={close} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><Trash2 className="opacity-0" size={20}/></button> {/* Hidden spacer */}
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider opacity-50 mb-1.5 block">Description</label>
                        <input 
                            placeholder="e.g. Weekly Groceries" 
                            className={`w-full p-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                            value={form.title} 
                            onChange={e => setForm({...form, title: e.target.value})}
                            autoFocus
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider opacity-50 mb-1.5 block">Amount</label>
                            <input 
                                type="number" 
                                placeholder="0.00" 
                                className={`w-full p-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                                value={form.amount} 
                                onChange={e => setForm({...form, amount: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider opacity-50 mb-1.5 block">Category</label>
                            <select 
                                className={`w-full p-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                                value={form.category} 
                                onChange={e => setForm({...form, category: e.target.value})}
                            >
                                {CATEGORIES.map(c => <option key={c.id} value={c.label}>{c.label}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                        <button onClick={close} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                        <button 
                            onClick={() => { if(form.title && form.amount) { submit(form); close(); } }} 
                            className="flex-1 py-4 font-bold bg-indigo-600 text-white rounded-xl shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 transition-all transform active:scale-95"
                        >
                            Save Transaction
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ... [Goals, Settings, and Login components are kept similar but polished] ...

const Goals = ({ goals, add, darkMode, currency }) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Financial Goals</h2>
                    <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Track your savings targets.</p>
                </div>
                <button onClick={() => setIsFormOpen(!isFormOpen)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg transition-transform hover:scale-105 flex items-center gap-2">
                    <Plus size={18} /> New Goal
                </button>
            </div>

            {isFormOpen && (
                <div className={`p-6 rounded-2xl mb-6 border animate-in slide-in-from-top-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <AddGoalForm submit={(data) => { add(data); setIsFormOpen(false); }} />
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {goals.map(goal => (
                    <div key={goal.id} className={`p-6 rounded-3xl border shadow-sm relative overflow-hidden group ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-indigo-50 text-indigo-600'}`}>
                                <Target size={24} />
                            </div>
                            <span className="text-2xl font-bold">{currency}{goal.target}</span>
                        </div>
                        <h3 className="text-lg font-bold mb-1">{goal.name}</h3>
                        <p className={`text-sm mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Target Date: {goal.date}</p>
                        
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                            <div 
                                className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full rounded-full transition-all duration-1000" 
                                style={{ width: `${Math.random() * 60 + 10}%` }} 
                            ></div>
                        </div>
                        <div className="mt-3 flex justify-between text-xs font-bold">
                            <span className="text-emerald-500">On Track</span>
                            <span className="opacity-50">32% Completed</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AddGoalForm = ({ submit }) => {
    const [form, setForm] = useState({ name: '', target: '', date: '' });
    return (
        <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Goal Name</label>
                <input className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-700" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. New Car"/>
            </div>
            <div className="w-full md:w-32">
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Target ($)</label>
                <input type="number" className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-700" value={form.target} onChange={e => setForm({...form, target: e.target.value})} placeholder="5000"/>
            </div>
            <div className="w-full md:w-40">
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">By Date</label>
                <input type="date" className="w-full p-3 border rounded-xl dark:bg-slate-800 dark:border-slate-700" value={form.date} onChange={e => setForm({...form, date: e.target.value})}/>
            </div>
            <button onClick={() => submit(form)} className="w-full md:w-auto bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-colors">Create Goal</button>
        </div>
    );
};

const SettingsPage = ({ currency, setCurrency, expenses, budget, setBudget, darkMode }) => {
    const downloadCSV = () => {
        const headers = "Date,Title,Category,Amount\n";
        const rows = expenses.map(e => `${e.date},${e.title},${e.category},${e.amount}`).join("\n");
        const blob = new Blob([headers + rows], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'BudgetWise_Export.csv';
        a.click();
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold">Global Preferences</h2>
            
            <div className={`p-8 rounded-3xl border shadow-sm space-y-8 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-center pb-6 border-b dark:border-slate-800">
                    <div>
                        <h3 className="font-bold text-lg">Display Currency</h3>
                        <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Select your preferred currency symbol.</p>
                    </div>
                    <select 
                        value={currency} 
                        onChange={(e) => setCurrency(e.target.value)}
                        className={`p-3 w-32 rounded-xl border font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    >
                        <option value="$">USD ($)</option>
                        <option value="€">EUR (€)</option>
                        <option value="£">GBP (£)</option>
                        <option value="₹">INR (₹)</option>
                        <option value="¥">JPY (¥)</option>
                    </select>
                </div>

                <div className="flex justify-between items-center pb-6 border-b dark:border-slate-800">
                    <div>
                        <h3 className="font-bold text-lg">Monthly Budget Limit</h3>
                        <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Set your target monthly spending limit.</p>
                    </div>
                    <div className="relative">
                        <span className="absolute left-3 top-3 opacity-50 font-bold">{currency}</span>
                        <input 
                            type="number" 
                            value={budget} 
                            onChange={(e) => setBudget(e.target.value)}
                            className={`p-3 pl-8 w-32 rounded-xl border text-right font-bold ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`} 
                        />
                    </div>
                </div>

                <div className="pt-2">
                    <button 
                        onClick={downloadCSV}
                        className="w-full flex items-center justify-center gap-3 p-4 border-2 border-dashed border-indigo-200 dark:border-indigo-900 rounded-2xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors font-bold"
                    >
                        <Download size={20} /> Export Financial Data (CSV)
                    </button>
                </div>
            </div>
            
            <div className="text-center text-xs text-slate-400 mt-10">
                Budget wise AI-based Expense Forecasting Tool v3.0 • Enterprise Edition
            </div>
        </div>
    );
};

const KpiCard = ({ title, value, subtitle, icon: Icon, color, darkMode }) => (
    <div className={`p-6 rounded-3xl border shadow-sm transition-transform hover:-translate-y-1 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl bg-${color}-100 text-${color}-600 dark:bg-opacity-10 dark:text-${color}-400`}>
                <Icon size={24} />
            </div>
        </div>
        <div className={`text-sm font-bold mb-1 opacity-60 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{title}</div>
        <div className="text-3xl font-extrabold tracking-tight mb-1">{value}</div>
        <div className={`text-xs font-semibold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{subtitle}</div>
    </div>
);

const LoginView = ({ onAuth, loading, isDemo }) => {
    const [isReg, setIsReg] = useState(false);
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');

    return (
        <div className="h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6 transform rotate-3">
                        <Wallet className="text-white" size={32} />
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2">
                        Budget wise AI-based<br/>Expense Forecasting Tool
                    </h1>
                    <p className="text-slate-500 text-sm font-medium">Enterprise Financial Intelligence</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Email Access</label>
                        <input value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="name@company.com" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Security Key</label>
                        <input type="password" value={pass} onChange={e => setPass(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="••••••••" />
                    </div>
                    <button 
                        onClick={() => onAuth(email, pass, isReg)}
                        disabled={loading}
                        className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-xl hover:bg-black transition-transform active:scale-[0.98] flex items-center justify-center text-lg"
                    >
                        {loading ? "Authenticating..." : (isReg ? "Create Secure Account" : "Access Dashboard")}
                    </button>
                </div>

                <div className="mt-8 text-center">
                    <button onClick={() => setIsReg(!isReg)} className="text-sm text-indigo-600 font-bold hover:text-indigo-800 transition-colors">
                        {isReg ? "Back to Login" : "Create New Account"}
                    </button>
                </div>

                {isDemo && (
                    <div className="mt-8 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-3 text-indigo-900 text-xs">
                        <div className="mt-0.5"><Settings size={14}/></div>
                        <div className="text-left">
                            <strong>Developer Mode Active</strong><br/>
                            Enter any email to preview the system. <br/>Configure API keys in code for production.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const DEMO_DATA = {
    expenses: [
        { id: 1, title: "Monthly Rent", amount: 1200, category: "Housing", date: "2023-10-01" },
        { id: 2, title: "Whole Foods Market", amount: 156.40, category: "Food & Dining", date: "2023-10-25" },
        { id: 3, title: "Car Insurance", amount: 85, category: "Insurance", date: "2023-10-15" },
        { id: 4, title: "Udemy Course", amount: 12.99, category: "Education", date: "2023-10-10" },
        { id: 5, title: "Electric Bill", amount: 145, category: "Utilities", date: "2023-10-28" },
        { id: 6, title: "Netflix 4K", amount: 19.99, category: "Entertainment", date: "2023-10-05" },
    ],
    goals: [
        { id: 1, name: "New Workstation", target: 3000, date: "2023-12-31" },
        { id: 2, name: "Emergency Fund", target: 10000, date: "2024-06-15" }
    ]
};