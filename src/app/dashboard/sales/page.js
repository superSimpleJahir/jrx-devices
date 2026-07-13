export const metadata = {
  title: 'সেলস ম্যানেজার | JRX Devices ERP',
  description: 'বিক্রয় ও মেমো জেনারেটর।',
};

export default function SalesPlaceholder() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900/20 max-w-2xl text-center md:text-left">
        <h2 className="text-xl font-bold text-white mb-2">💸 Sales Manager (নতুন বিক্রয় ও মেমো জেনারেটর)</h2>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">
          এই মডিউলটি **Day 3** এর জন্য ডেভেলপমেন্ট প্ল্যানে বরাদ্দ করা আছে। এখানে মাল্টিপল ফোন একসাথে সিলেক্ট করে সেল এন্ট্রি করা হবে এবং একটি আকর্ষণীয় পিডিএফ ইনভয়েস সরাসরি জেনারেট করা হবে।
        </p>
        <div className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          Planned for Day 3
        </div>
      </div>
    </div>
  );
}
