'use client';

import { useState, useEffect } from 'react';
import { 
  TrendingDown, 
  Plus, 
  Trash2, 
  Calendar, 
  Tag, 
  DollarSign, 
  FileText, 
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2
} from 'lucide-react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Utility');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Set document title on load
  useEffect(() => {
    document.title = 'খরচের ম্যানেজার | JRX Devices ERP';
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/expenses');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'খরচের তালিকা লোড করতে ব্যর্থ হয়েছে');
      }
      setExpenses(data.expenses || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !category || !amount) {
      setError('অনুগ্রহ করে প্রয়োজনীয় সব ফিল্ড পূরণ করুন।');
      return;
    }

    if (Number(amount) <= 0) {
      setError('খরচের পরিমাণ অবশ্যই শূন্য থেকে বেশি হতে হবে।');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          amount: Number(amount),
          expenseDate,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'খরচ রেকর্ড করতে ব্যর্থ হয়েছে');
      }

      setSuccessMsg('খরচ সফলভাবে যুক্ত করা হয়েছে!');
      // Reset form fields
      setTitle('');
      setAmount('');
      setNotes('');
      setExpenseDate(new Date().toISOString().split('T')[0]);
      
      // Refresh list
      fetchExpenses();

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMsg('');
      }, 3000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'খরচ রেকর্ড করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, expenseTitle) => {
    if (!confirm(`আপনি কি নিশ্চিত যে "${expenseTitle}" খরচটি মুছে ফেলতে চান?`)) {
      return;
    }

    try {
      setError('');
      setSuccessMsg('');
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'খরচ মুছতে ব্যর্থ হয়েছে');
      }

      setSuccessMsg('খরচটি সফলভাবে মুছে ফেলা হয়েছে।');
      // Refresh list
      fetchExpenses();

      setTimeout(() => {
        setSuccessMsg('');
      }, 3000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'খরচ মুছতে ব্যর্থ হয়েছে।');
    }
  };

  // Get total expense amount
  const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Filtered expenses
  const filteredExpenses = expenses.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Category Badge Style mapping
  const getCategoryStyle = (cat) => {
    switch (cat) {
      case 'Rent':
        return 'bg-purple-500/10 border-purple-500/20 text-purple-400';
      case 'Utility':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'Salary':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      case 'Transport':
        return 'bg-sky-500/10 border-sky-500/20 text-sky-400';
      default:
        return 'bg-zinc-500/10 border-zinc-500/20 text-zinc-400';
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            📉 খরচ ম্যানেজার (Expense Tracker)
          </h1>
          <p className="text-xs text-zinc-400">ব্যবসার আনুষঙ্গিক খরচ যেমন দোকান ভাড়া, বেতন ও অন্যান্য বিল ট্র্যাকিং</p>
        </div>

        {/* Real-time Total Card */}
        <div className="px-5 py-3 rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex items-center gap-3 shrink-0">
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-medium">সর্বমোট খরচ (Total Expenses)</p>
            <p className="text-lg font-black text-rose-400">৳{totalAmount.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/30 rounded-xl animate-fade-in">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="text-zinc-500 hover:text-zinc-300 text-xs">বন্ধ করুন</button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-3 p-4 text-sm text-emerald-200 border border-emerald-950 bg-emerald-950/30 rounded-xl animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="flex-1">{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="text-zinc-500 hover:text-zinc-300 text-xs">বন্ধ করুন</button>
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Form */}
        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Plus className="h-5 w-5 text-indigo-400" />
            নতুন খরচ যুক্ত করুন
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">খরচের নাম / বিবরণ (Title) *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: দোকান ভাড়া - জুলাই ২০২৬"
                required
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
              />
            </div>

            {/* Category & Amount Group */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium block">ক্যাটাগরি (Category) *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm cursor-pointer"
                >
                  <option value="Rent">Rent (ভাড়া)</option>
                  <option value="Utility">Utility (বিল)</option>
                  <option value="Salary">Salary (বেতন)</option>
                  <option value="Transport">Transport (যাতায়াত)</option>
                  <option value="Others">Others (অন্যান্য)</option>
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium block">খরচের পরিমাণ (Amount in ৳) *</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="যেমন: ৫০০০"
                  required
                  min="1"
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
                />
              </div>
            </div>

            {/* Date Selector */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">তারিখ (Date) *</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm cursor-pointer"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">মন্তব্য (Notes - ঐচ্ছিক)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="অতিরিক্ত কোনো তথ্য থাকলে লিখুন..."
                rows="3"
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-400 text-white font-bold text-sm shadow-md hover:shadow-indigo-500/10 transition duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  সংরক্ষণ হচ্ছে...
                </>
              ) : (
                'সংরক্ষণ করুন'
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Expense Directory List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Filters Banner */}
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search Bar */}
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="খরচ সার্চ করুন..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-xs"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
              <Filter className="h-4 w-4 text-zinc-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-xs cursor-pointer"
              >
                <option value="All">All Categories (সব ক্যাটাগরি)</option>
                <option value="Rent">Rent (দোকান ভাড়া)</option>
                <option value="Utility">Utility (ইউটিলিটি বিল)</option>
                <option value="Salary">Salary (বেতন)</option>
                <option value="Transport">Transport (যাতায়াত)</option>
                <option value="Others">Others (অন্যান্য)</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/20 overflow-hidden">
            {loading ? (
              /* Loading Skeletons */
              <div className="p-6 space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between gap-4 animate-pulse">
                    <div className="w-1/3 h-5 bg-zinc-800 rounded" />
                    <div className="w-1/5 h-5 bg-zinc-800 rounded" />
                    <div className="w-1/8 h-7 bg-zinc-800 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : filteredExpenses.length === 0 ? (
              /* Empty State */
              <div className="p-12 text-center">
                <div className="inline-block p-4 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-600 mb-4">
                  <TrendingDown className="h-10 w-10" />
                </div>
                <h3 className="text-base font-bold text-zinc-300 mb-1">কোনো খরচের রেকর্ড পাওয়া যায়নি</h3>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  সার্চ ফিল্টার রিসেট করে দেখুন অথবা বাম পাশের ফর্ম থেকে নতুন খরচের এন্ট্রি সাবমিট করুন।
                </p>
              </div>
            ) : (
              <>
                {/* Desktop View Table */}
                <div className="hidden xl:block overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm text-zinc-300">
                    <thead className="bg-zinc-900/60 border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">বিবরণ (Title)</th>
                        <th className="px-5 py-3">ক্যাটাগরি (Category)</th>
                        <th className="px-5 py-3">তারিখ (Date)</th>
                        <th className="px-5 py-3 text-right">টাকা (Amount)</th>
                        <th className="px-5 py-3 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 bg-transparent">
                      {filteredExpenses.map((item) => (
                        <tr key={item._id} className="hover:bg-zinc-900/30 transition duration-150">
                          <td className="px-5 py-3 max-w-[200px] truncate">
                            <div className="font-semibold text-white truncate" title={item.title}>
                              {item.title}
                            </div>
                            {item.notes && (
                              <div className="text-[10px] text-zinc-500 truncate" title={item.notes}>
                                {item.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${getCategoryStyle(item.category)}`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs text-zinc-400">
                            {new Date(item.expenseDate).toLocaleDateString('bn-BD', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="px-5 py-3 text-right font-bold text-white">
                            ৳{item.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              onClick={() => handleDelete(item._id, item.title)}
                              className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List */}
                <div className="block xl:hidden divide-y divide-zinc-800 bg-transparent">
                  {filteredExpenses.map((item) => (
                    <div key={item._id} className="p-4 space-y-3 hover:bg-zinc-900/20">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-0.5 min-w-0">
                          <h4 className="font-semibold text-white text-sm truncate" title={item.title}>
                            {item.title}
                          </h4>
                          {item.notes && (
                            <p className="text-[10px] text-zinc-500 truncate">{item.notes}</p>
                          )}
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border shrink-0 ${getCategoryStyle(item.category)}`}>
                          {item.category}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-zinc-900/60">
                        <span className="text-[10px] text-zinc-500">
                          {new Date(item.expenseDate).toLocaleDateString('bn-BD', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-sm text-white">
                            ৳{item.amount.toLocaleString('en-IN')}
                          </span>
                          <button
                            onClick={() => handleDelete(item._id, item.title)}
                            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
