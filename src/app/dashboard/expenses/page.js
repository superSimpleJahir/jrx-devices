export const metadata = {
  title: 'খরচের হিসেব | JRX Devices ERP',
  description: 'অন্যান্য খরচের হিসেব।',
};

export default function ExpensesPlaceholder() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900/20 max-w-2xl text-center md:text-left">
        <h2 className="text-xl font-bold text-white mb-2">📉 Expense Tracker (অন্যান্য খরচ ম্যানেজার)</h2>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
          এই মডিউলটি **Day 4** এর জন্য ডেভেলপমেন্ট প্ল্যানে বরাদ্দ করা আছে। দোকান ভাড়া, কর্মচারীদের বেতন, কারেন্ট বিল ইত্যাদি সহ বিভিন্ন খরচ এন্ট্রি এবং ক্যাটাগরি ট্র্যাকিং করা হবে।
        </p>
        <div className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-400">
          Planned for Day 4
        </div>
      </div>
    </div>
  );
}
