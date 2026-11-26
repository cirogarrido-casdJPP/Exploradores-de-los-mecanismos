import { useState } from 'react';
import { Cog } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Ilustración técnica CASD',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F3D82]/10 via-[#F8FAFC] to-[#DC2626]/10 border border-slate-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-xl bg-[#0F3D82]/10 flex items-center justify-center text-[#0F3D82] mb-3">
          <Cog className="w-7 h-7" />
        </div>
        <p className="text-sm font-semibold text-slate-800">{fallbackTitle}</p>
        <p className="text-xs text-slate-500 mt-1">Colegio CASD José Prudencio Padilla</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
