import { Outlet } from 'react-router-dom';

export default function PublicLayout() {
  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F7FB]">
      <div className="safe-bottom mx-auto min-h-[100dvh] w-full max-w-2xl bg-[#F4F7FB] lg:py-8">
        <Outlet />
      </div>
    </div>
  );
}
