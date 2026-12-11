import { Outlet } from 'react-router-dom';
import { AdminHeader } from './AdminHeader';

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-cream-50">
      <AdminHeader />
      <main className="max-w-[1400px] mx-auto px-6 pt-2.5 pb-5">
        <Outlet />
      </main>
    </div>
  );
}
