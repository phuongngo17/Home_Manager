import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function PlaceholderModulePage({ title, description }) {
  const navigate = useNavigate();

  return (
    <div>
      <header className="safe-top rounded-b-3xl bg-gradient-to-r from-[#1E3A5F] to-[#0F2942] text-white lg:rounded-3xl">
        <div className="flex items-center gap-3 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Quay về Trang chủ"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-base font-bold lg:text-xl">{title}</h1>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:px-0">
        <EmptyState
          icon={Construction}
          title={`Màn hình ${title} sẵn sàng nối API`}
          description={
            description ||
            'API module tương ứng đã được khởi tạo trong src/api/ và sẽ hoàn thiện giao diện ở bước 5B.'
          }
        />
      </main>
    </div>
  );
}
