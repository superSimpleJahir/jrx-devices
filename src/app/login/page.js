import LoginForm from './LoginForm';

export const metadata = {
  title: 'লগইন | JRX Devices ERP',
  description: 'JRX Devices ERP সিস্টেমে প্রবেশ করতে সুরক্ষিতভাবে লগইন করুন।',
};

export default function LoginPage() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-zinc-950 p-4 overflow-hidden">
      {/* Grid overlay for aesthetic premium depth */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      {/* Subtle background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-950/20 rounded-full blur-[120px] pointer-events-none" />

      <LoginForm />
    </main>
  );
}
