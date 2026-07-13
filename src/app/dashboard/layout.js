import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { redirect } from 'next/navigation';
import DashboardLayoutClient from './DashboardLayoutClient';

export const metadata = {
  title: 'ড্যাশবোর্ড | JRX Devices ERP',
  description: 'JRX Devices ERP ড্যাশবোর্ড ওভারভিউ।',
};

export default async function DashboardLayout({ children }) {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get('token');

  let user = { username: 'Guest', role: 'sales-staff' };

  if (tokenCookie && tokenCookie.value) {
    try {
      // Decode JWT safely on the server side
      const decoded = jwt.verify(tokenCookie.value, process.env.JWT_SECRET);
      user = {
        username: decoded.username,
        role: decoded.role,
      };
    } catch (error) {
      console.error('Invalid token in dashboard layout, redirecting to login:', error.message);
      redirect('/login');
    }
  } else {
    redirect('/login');
  }

  return (
    <DashboardLayoutClient user={user}>
      {children}
    </DashboardLayoutClient>
  );
}
