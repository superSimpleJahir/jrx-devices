'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Receipt, 
  Plus, 
  Search, 
  Printer, 
  Calendar, 
  DollarSign, 
  Smartphone,
  RefreshCw,
  AlertCircle,
  ShoppingBag
} from 'lucide-react';
import { generateInvoicePDF } from '@/lib/invoiceHelper';

export default function SalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Set page title on load
  useEffect(() => {
    document.title = 'সেলস ম্যানেজার | JRX Devices ERP';
    fetchSales();
  }, []);

  const fetchSales = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/sales');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'সেলস ডাটা লোড করতে ব্যর্থ হয়েছে');
      }
      setSales(data.sales || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleReprint = (sale) => {
    try {
      generateInvoicePDF(sale);
    } catch (err) {
      console.error('Error generating invoice PDF:', err);
      alert('ইনভয়েস পিডিএফ জেনারেট করতে সমস্যা হয়েছে।');
    }
  };

  // Calculations
  const totalSalesRevenue = sales.reduce((sum, item) => sum + item.grandTotal, 0);
  const totalItemsSold = sales.reduce((sum, item) => sum + (item.items ? item.items.length : 0), 0);
  const totalSalesCount = sales.length;

  // Filtered sales
  const filteredSales = sales.filter(sale => {
    const query = searchQuery.toLowerCase();
    return (
      sale.invoiceNumber.toLowerCase().includes(query) ||
      sale.customerName.toLowerCase().includes(query) ||
      sale.customerPhone.toLowerCase().includes(query) ||
      (sale.customerShopName && sale.customerShopName.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            💸 সেলস ম্যানেজার (Sales Manager)
          </h1>
          <p className="text-xs text-zinc-400">নতুন কাস্টমার সেলস এন্ট্রি করুন এবং পূর্বের সেলস রসিদগুলো দেখুন</p>
        </div>

        <Link
          href="/dashboard/sales/new"
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg hover:shadow-indigo-500/10 transition duration-200 shrink-0 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>নতুন বিক্রয় (New Sale)</span>
        </Link>
      </div>

      {/* Analytics Summary Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Stat 1: Total Revenue */}
        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">সর্বমোট বিক্রয়মূল্য (Revenue)</p>
            <p className="text-xl font-black text-emerald-400">৳{totalSalesRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Stat 2: Total Items Sold */}
        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">মোট ফোন বিক্রি হয়েছে (Phones Sold)</p>
            <p className="text-xl font-black text-indigo-400">{totalItemsSold} টি</p>
          </div>
        </div>

        {/* Stat 3: Total Sales Invoices */}
        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <Receipt className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">মোট মেমো সংখ্যা (Total Invoices)</p>
            <p className="text-xl font-black text-purple-400">{totalSalesCount} টি</p>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/30 rounded-xl animate-fade-in">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="text-zinc-500 hover:text-zinc-300 text-xs">বন্ধ করুন</button>
        </div>
      )}

      {/* Filters Banner */}
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ইনভয়েস নং, কাস্টমারের নাম, ফোন বা দোকান দিয়ে সার্চ করুন..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-xs"
          />
        </div>

        {/* Refresh button */}
        <button
          onClick={fetchSales}
          className="p-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer"
          title="রিফ্রেশ করুন"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Sales Directory Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/20 overflow-hidden">
        {loading ? (
          /* Skeletons */
          <div className="p-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between gap-4 animate-pulse">
                <div className="w-1/4 h-5 bg-zinc-800 rounded" />
                <div className="w-1/3 h-5 bg-zinc-800 rounded" />
                <div className="w-1/6 h-5 bg-zinc-800 rounded" />
                <div className="w-1/12 h-8 bg-zinc-800 rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredSales.length === 0 ? (
          /* Empty State */
          <div className="p-12 text-center">
            <div className="inline-block p-4 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500 mb-4">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold text-zinc-300 mb-1">কোনো বিক্রয়ের রেকর্ড নেই</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-4">
              এখনো কোনো ফোন বিক্রি রেকর্ড করা হয়নি। উপরে "নতুন বিক্রয়" বাটনে ক্লিক করে প্রথম মেমোটি তৈরি করুন।
            </p>
            <Link
              href="/dashboard/sales/new"
              className="inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white font-medium text-xs transition duration-200"
            >
              <Plus className="h-4 w-4" />
              <span>প্রথম মেমো তৈরি করুন</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-zinc-300">
                <thead className="bg-zinc-900/60 border-b border-zinc-800 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3">ইনভয়েস নং (Invoice)</th>
                    <th className="px-5 py-3">ক্রেতার তথ্য (Customer Details)</th>
                    <th className="px-5 py-3 text-center">ক্যাটাগরি/পরিমাণ (Qty)</th>
                    <th className="px-5 py-3">পেমেন্ট মেথড</th>
                    <th className="px-5 py-3">বিক্রয়ের তারিখ</th>
                    <th className="px-5 py-3 text-right">সর্বমোট বিল (Grand Total)</th>
                    <th className="px-5 py-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 bg-transparent">
                  {filteredSales.map((sale) => (
                    <tr key={sale._id} className="hover:bg-zinc-900/30 transition duration-150">
                      {/* Invoice Number */}
                      <td className="px-5 py-4 font-bold text-indigo-400">
                        {sale.invoiceNumber}
                      </td>

                      {/* Customer Details */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{sale.customerName}</div>
                        <div className="text-[10px] text-zinc-400 flex flex-col">
                          <span>ফোন: {sale.customerPhone}</span>
                          {sale.customerShopName && <span>দোকান: {sale.customerShopName}</span>}
                        </div>
                      </td>

                      {/* Quantity */}
                      <td className="px-5 py-4 text-center font-semibold text-zinc-200">
                        {sale.items ? sale.items.length : 0} টি ফোন
                      </td>

                      {/* Payment Method */}
                      <td className="px-5 py-4 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 font-semibold">
                          {sale.paymentMethod}
                        </span>
                      </td>

                      {/* Sale Date */}
                      <td className="px-5 py-4 text-xs text-zinc-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          <span>
                            {new Date(sale.saleDate || sale.createdAt).toLocaleDateString('bn-BD', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Grand Total */}
                      <td className="px-5 py-4 text-right font-black text-white text-base">
                        ৳{sale.grandTotal.toLocaleString('en-IN')}
                      </td>

                      {/* Action Reprint */}
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleReprint(sale)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-semibold text-zinc-400 hover:text-indigo-400 hover:bg-indigo-950/20 hover:border-indigo-500/25 transition cursor-pointer"
                          title="মেমো প্রিন্ট করুন"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>মেমো</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block xl:hidden divide-y divide-zinc-800 bg-transparent">
              {filteredSales.map((sale) => (
                <div key={sale._id} className="p-4 space-y-3 hover:bg-zinc-900/10">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <span className="font-bold text-xs text-indigo-400 block">{sale.invoiceNumber}</span>
                      <h4 className="font-semibold text-white text-sm mt-0.5">{sale.customerName}</h4>
                      {sale.customerShopName && (
                        <p className="text-[10px] text-zinc-400">দোকান: {sale.customerShopName}</p>
                      )}
                    </div>
                    
                    <span className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-semibold border border-zinc-800 bg-zinc-900 text-zinc-300">
                      {sale.paymentMethod}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-zinc-400 bg-zinc-900/20 p-2 rounded-lg">
                    <span>ফোনের সংখ্যা: <b>{sale.items ? sale.items.length : 0} টি</b></span>
                    <span>৳{sale.grandTotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-zinc-900/60">
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(sale.saleDate || sale.createdAt).toLocaleDateString('bn-BD', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                    
                    <button
                      onClick={() => handleReprint(sale)}
                      className="inline-flex items-center gap-1 py-1 px-2 rounded-lg border border-zinc-800 bg-zinc-900 text-[10px] font-semibold text-zinc-400 hover:text-indigo-400"
                    >
                      <Printer className="h-3 w-3" />
                      <span>মেমো প্রিন্ট</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
