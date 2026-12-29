'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '../../DashboardLayoutClient';
import { 
  ArrowLeft, 
  Smartphone, 
  ShoppingBag, 
  User, 
  Calendar, 
  DollarSign, 
  FileText, 
  Hash, 
  AlertCircle,
  Clock,
  Download,
  CheckCircle,
  ExternalLink
} from 'lucide-react';

export default function ProductDetailPage({ params }) {
  const { id } = use(params);
  const user = useUser();
  const isStaff = user?.role === 'sales-staff';
  const [product, setProduct] = useState(null);
  const [saleInfo, setSaleInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchProductDetails() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'প্রোডাক্ট লোড করতে ব্যর্থ হয়েছে');
        }

        setProduct(data.product);
        setSaleInfo(data.saleInfo);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProductDetails();
    }
  }, [id]);

  const handleDownloadInvoice = () => {
    alert('ইনভয়েস পিডিএফ ডাউনলোড করার ফিচারটি Day 4 এ সেলস মডিউলের সাথে পুরোপুরি যুক্ত করা হবে।');
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-zinc-800 rounded-lg" />
          <div className="space-y-2">
            <div className="w-48 h-6 bg-zinc-800 rounded" />
            <div className="w-32 h-4 bg-zinc-900 rounded" />
          </div>
        </div>

        {/* Cards Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl" />
          <div className="h-64 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="inline-block p-4 rounded-full bg-red-950/20 border border-red-900/30 text-red-400">
          <AlertCircle className="h-10 w-10" />
        </div>
        <h3 className="text-lg font-bold text-zinc-200">ত্রুটি দেখা দিয়েছে</h3>
        <p className="text-sm text-zinc-400">{error || 'ফোনটি খুঁজে পাওয়া যায়নি।'}</p>
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-semibold text-sm transition"
        >
          <ArrowLeft className="h-4 w-4" />
          ইনভেন্টরিতে ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/products"
            className="flex items-center justify-center shrink-0 w-10 h-10 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {product.brand} {product.model}
              </h1>
              <span className={`inline-flex shrink-0 whitespace-nowrap items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                product.status === 'In Stock'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  product.status === 'In Stock' ? 'bg-emerald-400' : 'bg-indigo-400'
                }`} />
                {product.status === 'In Stock' ? 'স্টকে আছে' : 'বিক্রিত (Sold)'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-1 break-all">প্রোডাক্ট আইডি: {product._id}</p>
          </div>
        </div>

        {/* Back and Status Action Button */}
        {product.status === 'Sold' && saleInfo && (
          <button
            onClick={handleDownloadInvoice}
            className="flex items-center justify-center shrink-0 gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold text-sm transition shadow-sm hover:border-zinc-700 cursor-pointer"
          >
            <Download className="h-4 w-4 text-indigo-400" />
            ইনভয়েস পিডিএফ ডাউনলোড
          </button>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Phone Specifications Card */}
        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">ফোনের স্পেসিফিকেশন</h2>
              <p className="text-[10px] text-zinc-500">ডিভাইস কনফিগারেশন ও আইডেন্টিফিকেশন</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div>
              <span className="text-xs text-zinc-500 block mb-1">ব্র্যান্ড</span>
              <span className="font-semibold text-zinc-200">{product.brand}</span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block mb-1">মডেল</span>
              <span className="font-semibold text-zinc-200">{product.model}</span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block mb-1">র‌্যাম (RAM)</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 font-semibold text-xs inline-block">
                {product.ram}
              </span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block mb-1">রম (ROM)</span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 font-semibold text-xs inline-block">
                {product.rom}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-zinc-500 block mb-1">রঙ (Color)</span>
              <span className="font-semibold text-zinc-200">{product.color}</span>
            </div>
            
            <div className="col-span-2 border-t border-zinc-900 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5 text-zinc-600" />
                  IMEI 1
                </span>
                <span className="font-mono font-medium text-zinc-300 bg-zinc-900/60 px-2.5 py-1 rounded border border-zinc-800 text-xs">
                  {product.imei1}
                </span>
              </div>
              {product.imei2 && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 flex items-center gap-1">
                    <Hash className="h-3.5 w-3.5 text-zinc-600" />
                    IMEI 2
                  </span>
                  <span className="font-mono font-medium text-zinc-300 bg-zinc-900/60 px-2.5 py-1 rounded border border-zinc-800 text-xs">
                    {product.imei2}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Purchase Information Card */}
        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">ক্রয় সংক্রান্ত তথ্য</h2>
              <p className="text-[10px] text-zinc-500">সরবরাহকারী এবং ক্রয়ের আর্থিক হিসাব</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div className="col-span-2">
              <span className="text-xs text-zinc-500 block mb-1">সরবরাহকারীর নাম (Supplier)</span>
              <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                <User className="h-4 w-4 text-zinc-600" />
                {product.supplier}
              </span>
            </div>
            
            <div>
              <span className="text-xs text-zinc-500 block mb-1">ক্রয়ের তারিখ (Purchase Date)</span>
              <span className="font-medium text-zinc-300 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-zinc-600" />
                {new Date(product.purchaseDate).toLocaleDateString('bn-BD', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>

            <div>
              <span className="text-xs text-zinc-500 block mb-1">ভর্তির সময় (Entry Time)</span>
              <span className="font-medium text-zinc-400 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-zinc-600" />
                {new Date(product.createdAt).toLocaleTimeString('bn-BD', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>

            <div className="col-span-2 border-t border-zinc-900 pt-4 grid grid-cols-2 gap-4">
              {!isStaff ? (
                <>
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">ক্রয় মূল্য (Cost Price)</span>
                    <span className="text-lg font-bold text-zinc-300 flex items-center">
                      ৳{product.costPrice?.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">সম্ভাব্য বিক্রয় মূল্য (Expected Selling)</span>
                    <span className="text-lg font-bold text-white flex items-center">
                      ৳{product.sellingPrice?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <span className="text-xs text-zinc-500 block mb-1">সম্ভাব্য বিক্রয় মূল্য (Expected Selling)</span>
                  <span className="text-lg font-bold text-white flex items-center">
                    ৳{product.sellingPrice?.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sales Information Card (Only visible if Sold) */}
        {product.status === 'Sold' && (
          <div className="col-span-1 lg:col-span-2 p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
              <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">বিক্রয় ও কাস্টমার বিবরণ</h2>
                <p className="text-[10px] text-zinc-500">বিক্রয়ের বিবরণী ও ইনভয়েস ট্র্যাকিং</p>
              </div>
            </div>

            {saleInfo ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">ক্রেতার নাম (Customer)</span>
                    <span className="font-semibold text-zinc-200">{saleInfo.customerName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">দোকানের নাম (Shop Name)</span>
                    <span className="font-semibold text-zinc-200">
                      {saleInfo.customerShopName || 'ব্যক্তিগত ক্রেতা (N/A)'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">মোবাইল নম্বর</span>
                    <span className="font-semibold text-zinc-200 font-mono">{saleInfo.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-500 block mb-1">ডেলিভারি ঠিকানা</span>
                    <span className="font-semibold text-zinc-300">{saleInfo.customerAddress}</span>
                  </div>
                </div>

                <div className="space-y-4 p-4 rounded-xl bg-zinc-900/40 border border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">ইনভয়েস নম্বর:</span>
                    <span className="font-bold text-indigo-400 font-mono text-xs bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {saleInfo.invoiceNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">বিক্রির তারিখ:</span>
                    <span className="font-medium text-zinc-300 text-xs">
                      {new Date(saleInfo.saleDate).toLocaleDateString('bn-BD', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2">
                    <span className="text-xs text-zinc-500 font-semibold">আসল বিক্রয় মূল্য:</span>
                    <span className="font-extrabold text-white text-base">
                      ৳{saleInfo.actualSalePrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {!isStaff && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-zinc-500">লাভ (Profit):</span>
                      <span className="font-bold text-emerald-400 text-xs">
                        ৳{(saleInfo.actualSalePrice - product.costPrice).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center rounded-xl bg-zinc-900/20 border border-zinc-800">
                <AlertCircle className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
                <p className="text-sm text-zinc-400">এই প্রোডাক্টটি &quot;Sold&quot; হিসেবে চিহ্নিত করা হয়েছে, কিন্তু এর সাথে সম্পৃক্ত কোনো সেলস রেকর্ড খুঁজে পাওয়া যায়নি।</p>
                <p className="text-xs text-zinc-600 mt-1">সম্ভবত ডেটাবেজে সরাসরি পরিবর্তন করা হয়েছে অথবা ট্রানজেকশন ডিলিট করা হয়েছে।</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
