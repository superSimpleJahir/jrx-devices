'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Smartphone, 
  Check, 
  AlertCircle, 
  DollarSign, 
  Hash, 
  Layers, 
  Calendar, 
  User,
  Plus
} from 'lucide-react';

export default function AddProductPage() {
  const router = useRouter();

  // Form states
  const [brand, setBrand] = useState('Samsung');
  const [customBrand, setCustomBrand] = useState('');
  const [model, setModel] = useState('');
  const [ram, setRam] = useState('8GB');
  const [customRam, setCustomRam] = useState('');
  const [rom, setRom] = useState('128GB');
  const [customRom, setCustomRom] = useState('');
  const [color, setColor] = useState('');
  const [imei1, setImei1] = useState('');
  const [imei2, setImei2] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [supplier, setSupplier] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);

  // UI status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const brandOptions = ['Samsung', 'Apple', 'Xiaomi', 'Vivo', 'Oppo', 'Realme', 'OnePlus', 'Infinix', 'Tecno', 'Google', 'Other'];
  const ramOptions = ['4GB', '6GB', '8GB', '12GB', '16GB', 'Other'];
  const romOptions = ['64GB', '128GB', '256GB', '512GB', '1TB', 'Other'];

  const validateForm = () => {
    const finalBrand = brand === 'Other' ? customBrand.trim() : brand;
    if (!finalBrand) {
      setError('ব্র্যান্ড নির্বাচন করুন বা লিখুন');
      return false;
    }

    if (!model.trim()) {
      setError('মডেলের নাম আবশ্যক');
      return false;
    }

    const finalRam = ram === 'Other' ? customRam.trim() : ram;
    if (!finalRam) {
      setError('RAM সাইজ আবশ্যক');
      return false;
    }

    const finalRom = rom === 'Other' ? customRom.trim() : rom;
    if (!finalRom) {
      setError('ROM সাইজ আবশ্যক');
      return false;
    }

    if (!color.trim()) {
      setError('ফোনের কালার/রঙ আবশ্যক');
      return false;
    }

    // IMEI validation: exactly 15 digits
    const imeiRegex = /^\d{15}$/;
    if (!imeiRegex.test(imei1.trim())) {
      setError('IMEI 1 অবশ্যই ১৫ ডিজিটের সংখ্যা হতে হবে');
      return false;
    }

    if (imei2.trim() && !imeiRegex.test(imei2.trim())) {
      setError('IMEI 2 অবশ্যই ১৫ ডিজিটের সংখ্যা হতে হবে');
      return false;
    }

    if (imei1.trim() === imei2.trim()) {
      setError('IMEI 1 এবং IMEI 2 একই হতে পারবে না');
      return false;
    }

    if (!costPrice || Number(costPrice) <= 0) {
      setError('সঠিক ক্রয়মূল্য লিখুন');
      return false;
    }

    if (!sellingPrice || Number(sellingPrice) <= 0) {
      setError('সঠিক সম্ভাব্য বিক্রয়মূল্য লিখুন');
      return false;
    }

    if (!supplier.trim()) {
      setError('সরবরাহকারীর নাম আবশ্যক');
      return false;
    }

    if (!purchaseDate) {
      setError('ক্রয় করার তারিখ আবশ্যক');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);

    const finalBrand = brand === 'Other' ? customBrand.trim() : brand;
    const finalRam = ram === 'Other' ? customRam.trim() : ram;
    const finalRom = rom === 'Other' ? customRom.trim() : rom;

    const payload = {
      brand: finalBrand,
      model: model.trim(),
      ram: finalRam,
      rom: finalRom,
      color: color.trim(),
      imei1: imei1.trim(),
      imei2: imei2.trim(),
      costPrice: Number(costPrice),
      sellingPrice: Number(sellingPrice),
      supplier: supplier.trim(),
      purchaseDate,
      status: 'In Stock'
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'নতুন প্রোডাক্ট যোগ করতে ব্যর্থ হয়েছে');
      }

      setSuccess('নতুন ফোনটি ইনভেন্টরিতে সফলভাবে যোগ করা হয়েছে!');
      
      // Clear Form Fields
      setBrand('Samsung');
      setCustomBrand('');
      setModel('');
      setRam('8GB');
      setCustomRam('');
      setRom('128GB');
      setCustomRom('');
      setColor('');
      setImei1('');
      setImei2('');
      setCostPrice('');
      setSellingPrice('');
      setSupplier('');
      setPurchaseDate(new Date().toISOString().split('T')[0]);

      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
      console.error(err);
      setError(err.message || 'সার্ভার ত্রুটি। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Header breadcrumbs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link 
            href="/dashboard/products" 
            className="flex items-center justify-center p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">নতুন ফোন যুক্ত করুন</h1>
            <p className="text-xs text-zinc-400">স্টক বা ইনভেন্টরিতে নতুন ফোন এন্ট্রি করুন</p>
          </div>
        </div>
      </div>

      {/* Status Alerts */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/30 rounded-xl animate-shake">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 p-4 text-sm text-emerald-200 border border-emerald-950 bg-emerald-950/20 rounded-xl animate-fade-in">
          <Check className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main glassmorphism card */}
      <div className="relative p-4 sm:p-6 md:p-8 rounded-2xl border border-zinc-800/80 bg-zinc-950/40 backdrop-blur-xl shadow-xl">
        <div className="absolute top-0 right-0 -z-10 h-40 w-40 rounded-full bg-indigo-500/5 blur-3xl" />
        
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Phone Info */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 mb-4 pb-2 border-b border-zinc-800/50">
              ফোনের বিবরণ (Phone Info)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Brand dropdown / Custom input */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">ব্র্যান্ড (Brand)</label>
                <select
                  disabled={loading}
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                >
                  {brandOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                {brand === 'Other' && (
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    placeholder="ব্র্যান্ডের নাম লিখুন"
                    className="w-full mt-2 px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition duration-200 animate-slide-down"
                  />
                )}
              </div>

              {/* Model */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">মডেল নাম (Model Name)</label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Galaxy S24 Ultra, iPhone 15 Pro"
                  className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                />
              </div>

              {/* RAM dropdown / custom */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">RAM সাইজ</label>
                <select
                  disabled={loading}
                  value={ram}
                  onChange={(e) => setRam(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                >
                  {ramOptions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                {ram === 'Other' && (
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={customRam}
                    onChange={(e) => setCustomRam(e.target.value)}
                    placeholder="RAM সাইজ লিখুন (e.g. 24GB)"
                    className="w-full mt-2 px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition duration-200 animate-slide-down"
                  />
                )}
              </div>

              {/* ROM dropdown / custom */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">ROM/স্টোরেজ সাইজ</label>
                <select
                  disabled={loading}
                  value={rom}
                  onChange={(e) => setRom(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                >
                  {romOptions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                {rom === 'Other' && (
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={customRom}
                    onChange={(e) => setCustomRom(e.target.value)}
                    placeholder="ROM সাইজ লিখুন (e.g. 2TB)"
                    className="w-full mt-2 px-4 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition duration-200 animate-slide-down"
                  />
                )}
              </div>

              {/* Color */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">কালার/রঙ (Color)</label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g. Titanium Gray, Midnight Black"
                  className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Identification (IMEI) */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 mb-4 pb-2 border-b border-zinc-800/50">
              আইডেন্টিফিকেশন কোড (Identification Codes)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* IMEI 1 */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400 flex items-center gap-1">
                  IMEI 1 <span className="text-red-400 font-bold">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <Hash className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={imei1}
                    onChange={(e) => setImei1(e.target.value.replace(/\D/g, '').slice(0, 15))}
                    placeholder="১৫ ডিজিটের IMEI কোড (বাধ্যতামূলক)"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">সংখ্যায় ১৫ ডিজিট হবে (বাকি আছে {15 - imei1.length} ডিজিট)</p>
              </div>

              {/* IMEI 2 */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">IMEI 2 (ঐচ্ছিক)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <Hash className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    disabled={loading}
                    value={imei2}
                    onChange={(e) => setImei2(e.target.value.replace(/\D/g, '').slice(0, 15))}
                    placeholder="১৫ ডিজিটের IMEI কোড (যদি থাকে)"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">সংখ্যায় ১৫ ডিজিট হবে (বাকি আছে {15 - imei2.length} ডিজিট)</p>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Acquisition */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 mb-4 pb-2 border-b border-zinc-800/50">
              মূল্য ও ক্রয় সংক্রান্ত বিবরণ (Pricing & Acquisition)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Cost Price */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">ক্রয়মূল্য (Cost Price)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <span className="text-sm font-semibold">৳</span>
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    disabled={loading}
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
              </div>

              {/* Selling Price */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">সম্ভাব্য বিক্রয়মূল্য (Selling Price)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <span className="text-sm font-semibold">৳</span>
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    disabled={loading}
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
              </div>

              {/* Purchase Date */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">ক্রয়ের তারিখ (Purchase Date)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <Calendar className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="date"
                    required
                    disabled={loading}
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Supplier field */}
            <div className="grid grid-cols-1 gap-6 mt-6">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">সরবরাহকারীর নাম (Supplier Name)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                    <User className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder="সরবরাহকারী প্রতিষ্ঠান বা ব্যক্তির নাম"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-zinc-800/50 pt-6">
            <Link
              href="/dashboard/products"
              className="w-full sm:w-auto text-center px-6 py-3 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition duration-200 text-sm font-semibold"
            >
              বাতিল করুন
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg hover:shadow-indigo-500/25 transition duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="h-4.5 w-4.5" />
                  সংরক্ষণ করুন (Save)
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
