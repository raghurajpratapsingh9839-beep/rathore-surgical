import { useEffect } from 'react';
import { X } from 'lucide-react';

interface CataloguePlateModalProps {
  plate: {
    title: string;
    subtitle: string;
    image: string;
  } | null;
  onClose: () => void;
}

export function CataloguePlateModal({ plate, onClose }: CataloguePlateModalProps) {
  useEffect(() => {
    if (!plate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [plate, onClose]);

  if (!plate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={plate.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#0b0c10] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h3 className="font-display truncate text-base font-bold text-white sm:text-lg">{plate.title}</h3>
            <p className="truncate text-xs text-[#F3D578]">{plate.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalogue plate"
            className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-[#12141c] p-2 text-zinc-200 hover:border-rose-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-white p-3 sm:p-4">
          <img
            src={plate.image}
            alt={plate.title}
            className="mx-auto max-w-full rounded-xl shadow-md"
          />
        </div>
      </div>
    </div>
  );
}
