import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#0f172a]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-[20%] top-[-10%] h-[50%] w-[50%] rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="absolute -right-[15%] bottom-[-15%] h-[45%] w-[45%] rounded-full bg-purple-600/15 blur-[120px]" />
      </div>

      <Sidebar />

      <main className="relative z-10 min-h-screen pt-16 lg:ml-64 lg:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
