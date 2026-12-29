'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Search, 
  Trash2, 
  Printer, 
  User, 
  Smartphone, 
  CreditCard,
  Percent,
  Calculator,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Plus
} from 'lucide-react';
import { generateInvoicePDF } from '@/lib/invoiceHelper';

export default function NewSalePage() {
  const router = useRouter();
  const [inStockProducts, setInStockProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Customer Information Form State
  const [customerName, setCustomerName] = useState('');
  const [customerShopName, setCustomerShopName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');

  // Search and Cart State
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);

  const dropdownRef = useRef(null);

  // Fetch in stock products on mount
  useEffect(() => {
    document.title = 'নতুন বিক্রয় রসিদ | JRX Devices ERP';
    fetchInStockProducts();

    // Close search dropdown when clicking outside
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchInStockProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch('/api/products?status=In%20Stock');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'স্টক প্রোডাক্ট লোড করতে ব্যর্থ হয়েছে');
      }
      setInStockProducts(data.products || []);
    } catch (err) {
      console.error(err);
      setError('স্টকে থাকা প্রোডাক্টের তথ্য লোড করা যায়নি।');
    } finally {
      setLoadingProducts(false);
    }
  };

  // Filter products for suggestion dropdown based on query
  const filteredProducts = inStockProducts.filter(product => {
    // Exclude products already in cart
    const isAlreadyInCart = cart.some(item => item._id === product._id);
    if (isAlreadyInCart) return false;

    if (!searchQuery.trim()) return false;

    const query = searchQuery.toLowerCase();
    return (
      product.brand.toLowerCase().includes(query) ||
      product.model.toLowerCase().includes(query) ||
      product.imei1.toLowerCase().includes(query) ||
      (product.imei2 && product.imei2.toLowerCase().includes(query))
    );
  });

  const addToCart = (product) => {
    setCart([...cart, {
      ...product,
      actualPrice: product.sellingPrice // prefill with selling price
    }]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const updateActualPrice = (id, newPrice) => {
    setCart(cart.map(item => {
      if (item._id === id) {
        return {
          ...item,
          actualPrice: newPrice === '' ? '' : Number(newPrice)
        };
      }
      return item;
    }));
  };

  // Calculations
  const subTotal = cart.reduce((sum, item) => sum + (Number(item.actualPrice) || 0), 0);
  const grandTotal = Math.max(0, subTotal - Number(discount || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side Validations
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim() || !paymentMethod) {
      setError('অনুগ্রহ করে কাস্টমার সেকশনের সব আবশ্যিক ফিল্ড পূরণ করুন।');
      return;
    }

    if (cart.length === 0) {
      setError('ইনভয়েস তৈরি করতে অন্তত একটি প্রোডাক্ট কার্টে যোগ করুন।');
      return;
    }

    // Verify actualPrices are valid numbers
    const invalidItem = cart.find(item => item.actualPrice === '' || Number(item.actualPrice) <= 0);
    if (invalidItem) {
      setError(`অনুগ্রহ করে ${invalidItem.brand} ${invalidItem.model} এর সঠিক বিক্রয়মূল্য নির্ধারণ করুন।`);
      return;
    }

    if (Number(discount) < 0) {
      setError('ডিসকাউন্ট অবশ্যই পজিটিভ সংখ্যা হতে হবে।');
      return;
    }

    setSubmitting(true);
    try {
      const itemsPayload = cart.map(item => ({
        productId: item._id,
        brand: item.brand,
        model: item.model,
        imei1: item.imei1,
        imei2: item.imei2,
        actualPrice: Number(item.actualPrice)
      }));

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerShopName: customerShopName.trim() || undefined,
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          paymentMethod,
          items: itemsPayload,
          subTotal,
          discount: Number(discount || 0),
          grandTotal
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'বিক্রয় সাবমিট করতে ব্যর্থ হয়েছে');
      }

      setSuccess('বিক্রয় সম্পন্ন হয়েছে! মেমো ডাউনলোড এবং প্রিন্ট ডায়ালগ ওপেন হচ্ছে...');
      
      // Auto-trigger invoice download & print helper
      generateInvoicePDF(data.sale);

      // Reset form and cart
      setCart([]);
      setCustomerName('');
      setCustomerShopName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setDiscount(0);

      // Redirect to sales directory after a brief delay
      setTimeout(() => {
        router.push('/dashboard/sales');
        router.refresh();
      }, 2500);

    } catch (err) {
      console.error(err);
      setError(err.message || 'বিক্রয় সাবমিট করার সময় একটি ত্রুটি ঘটেছে।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Breadcrumb Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/sales"
          className="shrink-0 p-2 rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            📝 নতুন বিক্রয় রসিদ (New Sale & Memo)
          </h1>
          <p className="text-xs text-zinc-400">এক বা একাধিক প্রোডাক্ট কার্টে যুক্ত করে কাস্টমারের ইনভয়েস তৈরি করুন</p>
        </div>
      </div>

      {/* Message Banners */}
      {error && (
        <div className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-950 bg-red-950/20 rounded-xl animate-fade-in">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="text-zinc-500 hover:text-zinc-300 text-xs">বন্ধ করুন</button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 p-4 text-sm text-emerald-200 border border-emerald-950 bg-emerald-950/20 rounded-xl animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="flex-1">{success}</span>
        </div>
      )}

      {/* Main Two-Column Content Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Customer & Payment Details (1/3 width) */}
        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-zinc-900 pb-3">
            <User className="h-4.5 w-4.5 text-indigo-400" />
            ক্রেতার তথ্য (Customer Info)
          </h3>

          <div className="space-y-4">
            {/* Customer Name */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">কাস্টমারের নাম (Customer Name) *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: জাহিরুল ইসলাম"
                required
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
              />
            </div>

            {/* Shop Name */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">দোকানের নাম (Shop Name - optional)</label>
              <input
                type="text"
                value={customerShopName}
                onChange={(e) => setCustomerShopName(e.target.value)}
                placeholder="যেমন: টেক গ্যালারি (B2B হলে)"
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">মোবাইল নাম্বার (Phone Number) *</label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="যেমন: 017XXXXXXXX"
                required
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
              />
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block">ঠিকানা (Delivery Address) *</label>
              <textarea
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="যেমন: দোকান নং ১২, গাজীপুর চৌরাস্তা, গাজীপুর"
                required
                rows="3"
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm resize-none"
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-medium block flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                পেমেন্ট মেথড (Payment Method) *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-800 bg-zinc-900/40 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm cursor-pointer"
              >
                <option value="COD">Cash on Delivery (নগদ)</option>
                <option value="Bkash">bKash (বিকাশ)</option>
                <option value="Nagad">Nagad (নগদ অ্যাপ)</option>
                <option value="Bank Transfer">Bank Transfer (ব্যাংক ট্রান্সফার)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Search, Cart list, Totals (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Dynamic Search Box. z-10: each backdrop-blur card is its own stacking context,
              so without it the next card paints over the suggestions dropdown. */}
          <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl relative z-10" ref={dropdownRef}>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-zinc-900 pb-3 mb-4">
              <Smartphone className="h-4.5 w-4.5 text-indigo-400" />
              ফোন সিলেক্ট করুন (Search & Add Phones)
            </h3>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                <Search className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="মডেলের নাম, ব্র্যান্ড অথবা IMEI লিখে স্টক চেক করুন..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-sm"
              />

              {/* Suggestions Dropdown */}
              {showDropdown && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl z-50 max-h-60 overflow-y-auto divide-y divide-zinc-900">
                  {loadingProducts ? (
                    <div className="p-4 text-xs text-zinc-500 flex items-center gap-2">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      সার্চ করা হচ্ছে...
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="p-4 text-xs text-zinc-500 text-center">
                      কোনো ফোন স্টকে পাওয়া যায়নি
                    </div>
                  ) : (
                    filteredProducts.map(product => (
                      <div
                        key={product._id}
                        onClick={() => addToCart(product)}
                        className="p-3.5 hover:bg-zinc-900/60 cursor-pointer flex items-center justify-between gap-3 text-xs transition duration-150"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-bold text-white text-sm">
                            {product.brand} {product.model}
                          </div>
                          <div className="text-zinc-400">
                            RAM: {product.ram} | ROM: {product.rom} | {product.color}
                          </div>
                          <div className="text-[10px] text-zinc-500">
                            IMEI 1: {product.imei1} {product.imei2 ? `| IMEI 2: ${product.imei2}` : ''}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-extrabold text-white block text-sm">৳{product.sellingPrice.toLocaleString('en-IN')}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-wider">In Stock</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cart Table Container */}
          <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-zinc-900 pb-3 mb-4">
              <span>🛒 বিক্রয় তালিকা (Selected Items: {cart.length})</span>
            </h3>

            {cart.length === 0 ? (
              <div className="py-12 text-center text-zinc-500">
                <Smartphone className="h-10 w-10 mx-auto text-zinc-700 mb-3" />
                <p className="text-xs">কার্ট খালি! ওপরের সার্চ বক্স থেকে কাস্টমারের জন্য ফোন সিলেক্ট করুন।</p>
              </div>
            ) : (
              <>
                {/* Card view: the table's price input and remove button don't fit narrower columns */}
                <div className="xl:hidden space-y-3">
                  {cart.map((item) => (
                    <div key={item._id} className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/20 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-white text-sm">{item.brand} {item.model}</div>
                          <div className="text-xs text-zinc-400 mt-0.5">{item.ram}/{item.rom} | {item.color}</div>
                          <div className="font-mono text-[11px] text-zinc-400 mt-1">
                            <div>IMEI 1: {item.imei1}</div>
                            {item.imei2 && <div>IMEI 2: {item.imei2}</div>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          className="shrink-0 p-2.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
                          aria-label="তালিকা থেকে বাদ দিন"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                      <div className="flex items-end justify-between gap-3 border-t border-zinc-800 pt-3">
                        <div className="text-xs text-zinc-400">
                          গায়ের মূল্য (MRP)
                          <div className="font-semibold text-sm text-zinc-300 mt-1">৳{item.sellingPrice.toLocaleString('en-IN')}</div>
                        </div>
                        <label className="block w-36 text-xs text-zinc-400">
                          বিক্রয়মূল্য *
                          <span className="relative block mt-1">
                            <span className="absolute inset-y-0 left-3 flex items-center font-bold">৳</span>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={item.actualPrice}
                              onChange={(e) => updateActualPrice(item._id, e.target.value)}
                              min="1"
                              required
                              className="w-full pl-7 pr-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-extrabold text-right focus:outline-none focus:border-indigo-500 text-sm"
                            />
                          </span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden xl:block overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs text-zinc-300">
                    <thead className="border-b border-zinc-800 text-zinc-400 font-bold text-[10px] uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 pb-4">ফোন মডেল (Product)</th>
                        <th className="py-2.5 pb-4">IMEI Details</th>
                        <th className="py-2.5 pb-4 pr-3 text-right">গায়ের মূল্য (MRP)</th>
                        <th className="py-2.5 pb-4 text-right w-36">বিক্রয়মূল্য (Actual Price) *</th>
                        <th className="py-2.5 pb-4 text-right">বাদ দিন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {cart.map((item) => (
                        <tr key={item._id} className="hover:bg-zinc-900/10 transition">
                          {/* Model details */}
                          <td className="py-3 pr-2">
                            <div className="font-bold text-white text-sm">
                              {item.brand} {item.model}
                            </div>
                            <div className="text-[10px] text-zinc-400 mt-0.5">
                              Specs: {item.ram}/{item.rom} | Color: {item.color}
                            </div>
                          </td>
  
                          {/* IMEI Info */}
                          <td className="py-3 pr-2 font-mono text-[10px] text-zinc-400">
                            <div>I1: {item.imei1}</div>
                            {item.imei2 && <div className="text-[9px] text-zinc-400 mt-0.5">I2: {item.imei2}</div>}
                          </td>
  
                          {/* MRP */}
                          <td className="py-3 pr-3 text-right font-semibold text-zinc-400">
                            ৳{item.sellingPrice.toLocaleString('en-IN')}
                          </td>
  
                          {/* Editable Actual Selling Price */}
                          <td className="py-3 text-right">
                            <div className="relative">
                              <span className="absolute inset-y-0 left-2 flex items-center text-zinc-400 font-bold">৳</span>
                              <input
                                type="number"
                                value={item.actualPrice}
                                onChange={(e) => updateActualPrice(item._id, e.target.value)}
                                placeholder="যেমন: ১৫০০০"
                                min="1"
                                required
                                className="w-full pl-5 pr-2 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-white font-extrabold text-right focus:outline-none focus:border-indigo-500 text-xs"
                              />
                            </div>
                          </td>
  
                          {/* Action remove */}
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item._id)}
                              className="p-1.5 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
                              title="তালিকা থেকে বাদ দিন"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Checkout billing summary block */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-xl grid grid-cols-1 xl:grid-cols-2 gap-6 items-center">
              {/* Calculations labels inputs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Calculator className="h-4 w-4" />
                  বিলিং বিবরণী (Billing Details)
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>সাব-টোটাল (Subtotal):</span>
                    <span className="font-extrabold text-white text-sm">৳{subTotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-400 gap-4 pt-1">
                    <span className="flex items-center gap-1">
                      <Percent className="h-3.5 w-3.5 text-zinc-400" />
                      ডিসকাউন্ট (Discount):
                    </span>
                    <div className="relative w-32 shrink-0">
                      <span className="absolute inset-y-0 left-2.5 flex items-center text-zinc-500 font-bold">৳</span>
                      <input
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                        placeholder="0"
                        min="0"
                        className="w-full pl-5 pr-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white font-extrabold text-right focus:outline-none focus:border-indigo-500 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between border-t border-zinc-800 pt-3 text-sm text-white font-black">
                    <span>সর্বমোট বিল (Grand Total):</span>
                    <span className="text-lg text-emerald-400">৳{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Checkout Submit Actions buttons */}
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 text-white font-bold text-sm shadow-xl hover:shadow-indigo-500/10 transition duration-200 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      বিক্রয় রেকর্ড হচ্ছে...
                    </>
                  ) : (
                    <>
                      <Printer className="h-4.5 w-4.5" />
                      মেমো তৈরি ও প্রিন্ট করুন
                    </>
                  )}
                </button>

                <p className="text-[10px] text-zinc-500 text-center leading-relaxed">
                  "Complete Sale" বাটনে ক্লিক করলে ডেটাবেজে ফোনগুলোর স্ট্যাটাস <b>Sold</b> এ পরিবর্তন হবে এবং স্বয়ংক্রিয়ভাবে একটি মেমো পিডিএফ ডাউনলোড হবে।
                </p>
              </div>
            </div>
          )}
        </div>

      </form>
    </div>
  );
}
