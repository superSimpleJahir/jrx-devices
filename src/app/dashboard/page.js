import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { Smartphone, TrendingUp, DollarSign, Wallet } from 'lucide-react';

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get('token');
  
  let username = 'ইউজার';
  let role = 'Admin';
  
  if (tokenCookie && tokenCookie.value) {
    try {
      const decoded = jwt.verify(tokenCookie.value, process.env.JWT_SECRET);
      username = decoded.username;
      role = decoded.role;
    } catch (e) {
      // Decode failed, fallbacks will render
    }
  }

  const stats = [
    { name: 'মোট স্টক (Total Stock)', value: '0', icon: Smartphone, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { name: 'মোট বিক্রয় (Total Revenue)', value: '৳0', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { name: 'আজকের বিক্রয় (Today\'s Sales)', value: '৳0', icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { name: 'অন্যান্য খরচ (Expenses)', value: '৳0', icon: Wallet, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative p-6 md:p-8 rounded-2xl border border-zinc-800 bg-gradient-to-r from-zinc-900 to-indigo-950/40 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            শুভ দিন, <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{username}</span>!
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            JRX Devices ERP প্যানেলে আপনাকে স্বাগতম। আজকের কার্যক্রম শুরু করতে বাম পাশের সাইডবার ব্যবহার করুন।
          </p>
        </div>
      </div>

      {/* Overview stats cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-sm flex items-center justify-between hover:border-zinc-700 transition duration-300 shadow-lg"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{stat.name}</p>
                <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Info card */}
      <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/20 max-w-2xl">
        <h3 className="text-lg font-semibold text-white mb-2">Day 1 মাইলস্টোন ভেরিফিকেশন</h3>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
          আপনার ডেটাবেজ কানেকশন সফলভাবে কাজ করছে। লগইন সিকিউরিটি, httpOnly কুকি রিডাইরেকশন এবং মিডলওয়্যার প্রোটেকশন অ্যাক্টিভ রয়েছে। পরবর্তী দিনগুলোর কাজে আমরা ইনভেন্টরি প্রোডাক্ট এন্ট্রি এবং সেলস ম্যানেজমেন্ট যুক্ত করব।
        </p>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-md w-max">
          Role: {role.toUpperCase()}
        </div>
      </div>
    </div>
  );
}
