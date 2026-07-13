export const metadata = {
  title: 'ইনভেন্টরি | JRX Devices ERP',
  description: 'ইনভেন্টরি ম্যানেজমেন্ট।',
};

export default function InventoryPlaceholder() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900/20 max-w-2xl text-center md:text-left">
        <h2 className="text-xl font-bold text-white mb-2">📦 Inventory Management (স্টক তালিকা)</h2>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
          এই মডিউলটি **Day 2** এর জন্য ডেভেলপমেন্ট প্ল্যানে বরাদ্দ করা আছে। এখানে ফোনের ব্রান্ড, মডেল, IMEI এবং ক্রয়-বিক্রয় মূল্যের স্টক ডাটাবেজ থেকে রেন্ডার ও কন্ট্রোল করা হবে।
        </p>
        <div className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
          Planned for Day 2
        </div>
      </div>
    </div>
  );
}
