import { Outlet } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import Sidebar from '../components/Sidebar';

export default function HubLayout() {
  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F7FB] lg:flex">
      <Sidebar />
      <div className="flex min-h-[100dvh] min-w-0 flex-1 flex-col pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pl-64 lg:pb-0">
        <div className="mx-auto w-full max-w-7xl flex-1 lg:px-8 lg:py-6">
          <Outlet />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
