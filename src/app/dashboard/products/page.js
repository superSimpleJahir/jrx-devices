'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '../DashboardLayoutClient';
import { 
  Search, 
  Plus, 
  Smartphone, 
  Info, 
  Eye, 
  RefreshCw, 
  X,
  AlertCircle,
  TrendingUp,
  Tag
} from 'lucide-react';

export default function ProductsDirectoryPage() {
  const user = useUser();
  const isStaff = user?.role === 'sales-staff';
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch products from API
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams();
      if (search.trim()) {
        queryParams.append('search', search.trim());
      }
      if (statusFilter !== 'All') {
        queryParams.append('status', statusFilter);
      }

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'প্রোডাক্ট তালিকা লোড করতে ব্যর্থ হয়েছে');
      }

      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  // Debounce search input
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, statusFilter, fetchProducts]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            📦 ইনভেন্টরি ডিরেক্টরি (Inventory)
          </h1>
          <p className="text-xs text-zinc-400">বর্তমানে স্টকে ও বিক্রিত হওয়া সকল ফোনের তালিকা</p>
        </div>

        {/* Add Product Button */}
        <Link
          href="/dashboard/products/add"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-md hover:shadow-indigo-500/25 transition duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          নতুন ফোন যোগ করুন
        </Link>
      </div>

      {/* Stats summary banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/30 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">মোট ফোন এন্ট্রি</p>
            <p className="text-lg font-bold text-white">{products.length}</p>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/30 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">স্টকে আছে (In Stock)</p>
            <p className="text-lg font-bold text-white">
              {products.filter(p => p.status === 'In Stock').length}
            </p>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/30 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-red-500/10 text-red-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-zinc-500">বিক্রিত (Sold)</p>
            <p className="text-lg font-bold text-white">
              {products.filter(p => p.status === 'Sold').length}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Box */}
      <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-950/40 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Live Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ব্র্যান্ড, মডেল অথবা IMEI দিয়ে সার্চ করুন..."
            className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-zinc-900/50 p-1 rounded-lg border border-zinc-800 shrink-0">
          {['All', 'In Stock', 'Sold'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wide transition duration-200 ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {status === 'All' ? 'All (সব)' : status === 'In Stock' ? 'In Stock' : 'Sold'}
            </button>
          ))}
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/30 rounded-xl">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span>{error}</span>
          <button 
            onClick={fetchProducts}
            className="ml-auto flex items-center gap-1 text-xs text-red-400 hover:text-red-300 font-semibold"
          >
            <RefreshCw className="h-3 w-3 animate-spin-hover" />
            রিফ্রেশ
          </button>
        </div>
      )}

      {/* Table view & Card view container */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/20 overflow-hidden">
        {loading ? (
          /* Loading skeletons */
          <div className="p-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex flex-col md:flex-row items-center gap-4 justify-between animate-pulse">
                <div className="w-full md:w-1/4 h-5 bg-zinc-800 rounded" />
                <div className="w-full md:w-1/4 h-5 bg-zinc-800 rounded" />
                <div className="w-full md:w-1/6 h-5 bg-zinc-800 rounded" />
                <div className="w-full md:w-1/8 h-8 bg-zinc-800 rounded-lg" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          /* Empty state */
          <div className="p-12 text-center">
            <div className="inline-block p-4 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-600 mb-4">
              <Smartphone className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold text-zinc-300 mb-1">কোনো ফোন পাওয়া যায়নি</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              সার্চ কোয়েরি অথবা ফিল্টার পরিবর্তন করে দেখুন। অথবা ইনভেন্টরিতে নতুন ফোন যুক্ত করতে &quot;নতুন ফোন যোগ করুন&quot; বাটনে ক্লিক করুন।
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-zinc-300">
                <thead className="bg-zinc-900/60 border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Brand / Model</th>
                    <th className="px-6 py-4">Specs (RAM/ROM/Color)</th>
                    <th className="px-6 py-4">IMEI 1 & 2</th>
                    {!isStaff && <th className="px-6 py-4">Cost Price</th>}
                    <th className="px-6 py-4">Selling Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 bg-transparent">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-zinc-900/30 transition duration-150">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{product.brand}</div>
                        <div className="text-xs text-zinc-500">{product.model}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-400 font-medium">
                            {product.ram}
                          </span>
                          <span className="text-zinc-600">/</span>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-400 font-medium">
                            {product.rom}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-500 mt-1">{product.color}</div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">
                        <div><span className="text-zinc-500">IMEI1:</span> {product.imei1}</div>
                        {product.imei2 && (
                          <div className="text-zinc-500"><span className="text-zinc-500">IMEI2:</span> {product.imei2}</div>
                        )}
                      </td>
                      {!isStaff && (
                        <td className="px-6 py-4 font-medium text-zinc-400">
                          ৳{product.costPrice?.toLocaleString('en-IN')}
                        </td>
                      )}
                      <td className="px-6 py-4 font-semibold text-white">
                        ৳{product.sellingPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          product.status === 'In Stock'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            product.status === 'In Stock' ? 'bg-emerald-400' : 'bg-red-400'
                          }`} />
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/dashboard/products/${product._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition duration-200 text-xs font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="grid xl:hidden grid-cols-1 md:grid-cols-2 gap-4 p-3 sm:p-4">
              {products.map((product) => (
                <div 
                  key={product._id} 
                  className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/20 space-y-4 hover:border-zinc-700 transition duration-200"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <div className="font-semibold text-white">{product.brand}</div>
                      <div className="text-xs text-zinc-500">{product.model}</div>
                    </div>
                    <span className={`inline-flex shrink-0 items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                      product.status === 'In Stock'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                      {product.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-zinc-500">Specs</p>
                      <p className="text-zinc-300 font-medium">{product.ram} / {product.rom} ({product.color})</p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Supplier</p>
                      <p className="text-zinc-300 font-medium break-words">{product.supplier}</p>
                    </div>
                    {!isStaff ? (
                      <>
                        <div>
                          <p className="text-zinc-500">Cost Price</p>
                          <p className="text-zinc-400 font-medium">৳{product.costPrice?.toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                          <p className="text-zinc-500">Selling Price</p>
                          <p className="text-white font-semibold">৳{product.sellingPrice.toLocaleString('en-IN')}</p>
                        </div>
                      </>
                    ) : (
                      <div className="col-span-2">
                        <p className="text-zinc-500">Selling Price</p>
                        <p className="text-white font-semibold">৳{product.sellingPrice.toLocaleString('en-IN')}</p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-zinc-800/80 pt-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 font-mono text-[10px] text-zinc-500 space-y-0.5">
                      <div>IMEI1: {product.imei1}</div>
                      {product.imei2 && <div>IMEI2: {product.imei2}</div>}
                    </div>

                    <Link
                      href={`/dashboard/products/${product._id}`}
                      className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition duration-200 text-xs font-semibold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Link>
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
