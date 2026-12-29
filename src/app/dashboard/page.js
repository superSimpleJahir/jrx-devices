'use client';

import { useState, useEffect } from 'react';
import { useUser } from './DashboardLayoutClient';
import {
  AreaChartSkeleton,
  DashboardSkeleton,
  KpiValueSkeleton,
  PieChartSkeleton,
  PieLegendSkeleton,
  ProductsSkeleton
} from '@/components/skeletons';
import { 
  Smartphone, 
  TrendingUp, 
  DollarSign, 
  Wallet, 
  Calendar, 
  AlertCircle,
  RefreshCw,
  TrendingDown
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function DashboardPage() {
  const user = useUser();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalCOGS: 0,
    totalExpenses: 0,
    netProfit: 0
  });
  const [chartData, setChartData] = useState([]);
  const [expensePieData, setExpensePieData] = useState([]);
  const [loading, setLoading] = useState(true);
  // True until the first response: the page would otherwise show 0 everywhere
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');

  // Date states
  const [preset, setPreset] = useState('Last 30 Days');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [customActive, setCustomActive] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Colors for expense pie chart
  const COLORS = {
    Rent: '#a855f7',       // Purple
    Utility: '#eab308',    // Amber
    Salary: '#10b981',     // Emerald
    Transport: '#0ea5e9',  // Sky
    Others: '#71717a'      // Zinc
  };

  const getPresetDates = (selectedPreset) => {
    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (selectedPreset) {
      case 'Today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'Last 7 Days':
        start.setDate(today.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'Last 30 Days':
        start.setDate(today.getDate() - 29);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'This Month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      default:
        break;
    }
    return {
      startStr: start.toISOString().split('T')[0],
      endStr: end.toISOString().split('T')[0]
    };
  };

  // Mount logic
  useEffect(() => {
    setIsMounted(true);
    // Initialize dates with "Last 30 Days"
    const { startStr, endStr } = getPresetDates('Last 30 Days');
    setStartDate(startStr);
    setEndDate(endStr);
    fetchDashboardStats(startStr, endStr);
  }, []);

  const fetchDashboardStats = async (start, end) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/dashboard/stats?startDate=${start}&endDate=${end}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ড্যাশবোর্ড ডাটা লোড করতে সমস্যা হয়েছে');
      }
      setStats(data.stats);
      setChartData(data.chartData);
      setExpensePieData(data.expensePieData);
    } catch (err) {
      console.error('Fetch dashboard stats error:', err);
      setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handlePresetChange = (e) => {
    const selectedPreset = e.target.value;
    setPreset(selectedPreset);

    if (selectedPreset === 'Custom') {
      setCustomActive(true);
    } else {
      setCustomActive(false);
      const { startStr, endStr } = getPresetDates(selectedPreset);
      setStartDate(startStr);
      setEndDate(endStr);
      fetchDashboardStats(startStr, endStr);
    }
  };

  const handleCustomDateSubmit = (e) => {
    e.preventDefault();
    if (startDate && endDate) {
      fetchDashboardStats(startDate, endDate);
    }
  };

  if (!user || user.role === 'sales-staff') {
    // The layout is redirecting them to the inventory page
    return <ProductsSkeleton />;
  }

  if (initialLoading) return <DashboardSkeleton />;

  const kpis = [
    {
      name: 'সর্বমোট বিক্রয় (Total Revenue)',
      value: `৳${stats.totalRevenue.toLocaleString('en-IN')}`,
      desc: 'গ্রাহকের নিকট থেকে মোট বিক্রয় বিল',
      icon: DollarSign,
      color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5',
      iconColor: 'bg-indigo-500/10 text-indigo-400'
    },
    {
      name: 'ক্রয় খরচ (Purchase Cost - COGS)',
      value: `৳${stats.totalCOGS.toLocaleString('en-IN')}`,
      desc: 'বিক্রিত ডিভাইসগুলোর মোট ক্রয় মূল্য',
      icon: Smartphone,
      color: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
      iconColor: 'bg-amber-500/10 text-amber-400'
    },
    {
      name: 'অন্যান্য খরচ (Other Expenses)',
      value: `৳${stats.totalExpenses.toLocaleString('en-IN')}`,
      desc: 'দোকান ভাড়া, বেতন, ইউটিলিটি ইত্যাদি',
      icon: Wallet,
      color: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
      iconColor: 'bg-rose-500/10 text-rose-400'
    },
    {
      name: 'নীট লাভ/ক্ষতি (Net Profit)',
      value: `৳${stats.netProfit.toLocaleString('en-IN')}`,
      desc: 'মোট বিক্রয় - ক্রয়মূল্য - অন্যান্য খরচ',
      icon: TrendingUp,
      color: stats.netProfit >= 0 
        ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' 
        : 'text-red-400 border-red-500/20 bg-red-500/5',
      iconColor: stats.netProfit >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
    }
  ];

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative p-6 md:p-8 rounded-2xl border border-zinc-800 bg-gradient-to-r from-zinc-900 to-indigo-950/40 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            শুভ দিন, <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{user.username}</span>!
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            JRX Devices ERP ব্যবসার সার্বিক আয়, ব্যয় এবং নীট লাভ-ক্ষতির অ্যানালিটিক্স ওভারভিউ।
          </p>
        </div>
      </div>

      {/* Date Range Filter Panel */}
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-white">সময়সীমা ফিল্টার</h3>
            <p className="text-[10px] text-zinc-400">নির্ধারিত সময়ের ড্যাশবোর্ড ডাটা দেখুন</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full xl:w-auto">
          {/* Preset Select */}
          <select
            value={preset}
            onChange={handlePresetChange}
            className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="Today">Today (আজ)</option>
            <option value="Last 7 Days">Last 7 Days (৭ দিন)</option>
            <option value="Last 30 Days">Last 30 Days (৩০ দিন)</option>
            <option value="This Month">This Month (চলতি মাস)</option>
            <option value="Custom">Custom Range (কাস্টম)</option>
          </select>

          {/* Custom Date Form */}
          {customActive && (
            <form onSubmit={handleCustomDateSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500"
                required
              />
              <span className="text-xs text-zinc-500 self-center">থেকে</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500"
                required
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs transition cursor-pointer"
              >
                প্রয়োগ
              </button>
            </form>
          )}

          {/* Refresh Action */}
          <button
            onClick={() => fetchDashboardStats(startDate, endDate)}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white transition shrink-0 cursor-pointer self-end sm:self-auto"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/30 rounded-xl">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={index} 
              className={`p-5 rounded-2xl border flex items-center justify-between gap-3 shadow-lg hover:border-zinc-700 transition duration-300 ${kpi.color}`}
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{kpi.name}</p>
                {loading ? (
                  <KpiValueSkeleton />
                ) : (
                  <p className="text-2xl font-black tracking-tight">{kpi.value}</p>
                )}
                <p className="text-[10px] text-zinc-400">{kpi.desc}</p>
              </div>
              <div className={`p-3 rounded-xl shrink-0 ${kpi.iconColor}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales vs Costs Area Chart (Span 2 Columns) */}
        <div className="lg:col-span-2 min-w-0 p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/30 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">বিক্রয় বনাম খরচ (Revenue vs Cost)</h2>
              <p className="text-[10px] text-zinc-400">ব্যবসার আয় ও ব্যয়ের ওঠানামার চিত্র</p>
            </div>
            
            <div className="flex self-start sm:self-auto shrink-0 gap-4 text-[10px] text-zinc-400 font-semibold bg-zinc-900/60 p-2 rounded-lg border border-zinc-800">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-indigo-500" />
                <span>বিক্রয় (Sales)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span>খরচ (Costs)</span>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full">
            {loading ? (
              <AreaChartSkeleton />
            ) : chartData.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 bg-zinc-900/5 rounded-xl border border-zinc-900 border-dashed">
                <TrendingDown className="h-8 w-8 text-zinc-700 mb-2" />
                <span className="text-xs">এই সময়সীমায় কোনো লেনদেনের ডাটা পাওয়া যায়নি।</span>
              </div>
            ) : isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorCosts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#71717a" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#71717a" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `৳${value.toLocaleString()}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#d4d4d8',
                      fontSize: '11px'
                    }}
                    formatter={(value, name) => [
                      `৳${value.toLocaleString()}`, 
                      name === 'sales' ? 'বিক্রয় (Sales)' : 'খরচ (Costs)'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorSales)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="costs" 
                    stroke="#f43f5e" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorCosts)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Expenses Category Breakdown Pie Chart */}
        <div className="min-w-0 p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/30 shadow-lg space-y-6">
          <div>
            <h2 className="text-base font-bold text-white">খরচের খাতসমূহ (Expenses Breakdown)</h2>
            <p className="text-[10px] text-zinc-400">ক্যাটাগরি ভিত্তিক খরচের শতকরা হার</p>
          </div>

          <div className="h-[250px] w-full flex items-center justify-center">
            {loading ? (
              <PieChartSkeleton />
            ) : expensePieData.length === 0 ? (
              <div className="text-center space-y-2 text-zinc-400">
                <Wallet className="h-8 w-8 mx-auto text-zinc-700" />
                <p className="text-xs">কোনো খরচের ক্যাটাগরি রেকর্ড নেই</p>
              </div>
            ) : isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expensePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || COLORS.Others} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#d4d4d8',
                      fontSize: '11px'
                    }}
                    formatter={(value) => `৳${value.toLocaleString()}`}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    formatter={(value) => {
                      const translations = {
                        Rent: 'ভাড়া (Rent)',
                        Utility: 'বিল (Utility)',
                        Salary: 'বেতন (Salary)',
                        Transport: 'যাতায়াত',
                        Others: 'অন্যান্য'
                      };
                      return <span className="text-[10px] text-zinc-400 font-semibold">{translations[value] || value}</span>;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
          </div>
          
          {/* Details mini list */}
          {loading ? <PieLegendSkeleton /> : expensePieData.length > 0 && (
            <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 border-t border-zinc-900 pt-4">
              {expensePieData.map((item, i) => {
                const translations = {
                  Rent: 'ভাড়া',
                  Utility: 'ইউটিলিটি',
                  Salary: 'বেতন',
                  Transport: 'যাতায়াত',
                  Others: 'অন্যান্য'
                };
                return (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[item.name] || COLORS.Others }} />
                    <span className="font-medium">{translations[item.name] || item.name}:</span>
                    <span className="font-bold text-white">৳{item.value.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Info and help card */}
      <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/10 max-w-3xl">
        <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-1.5">
          <InfoIcon className="h-4.5 w-4.5 text-indigo-400" />
          ড্যাশবোর্ড অ্যানালিটিক্স লজিক ব্যাখ্যা
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          মোট বিক্রয় কাস্টমার বিক্রয় ইনভয়েসের গ্র্যান্ড টোটাল থেকে হিসাব করা হয়। ক্রয় খরচ (COGS) হলো যে ফোনগুলো বিক্রি হয়েছে শুধুমাত্র তাদের মূল ক্রয়মূল্য। অন্যান্য খরচের মধ্যে দোকান ভাড়া, কর্মচারী বেতন ইত্যাদি অন্তর্ভুক্ত। নীট লাভ হলো: <b>বিক্রয় - ক্রয় মূল্য - অন্যান্য খরচ</b>।
        </p>
      </div>
    </div>
  );
}

function InfoIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}
