import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Entry point khung cơ bản - sẽ gắn AppRoutes khi triển khai giao diện
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <main className="mx-auto min-h-screen max-w-[430px] bg-white p-4">
      <h1 className="text-lg font-semibold text-slate-900">HVAC Home Manager v2.1</h1>
    </main>
  </StrictMode>
);
