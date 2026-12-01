import React, { useState } from 'react';
import { Sprout } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AgriImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const AgriImage: React.FC<AgriImageProps> = ({
  src,
  alt,
  className,
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-[#EAF7EC] text-[#087A35] p-4 text-center select-none',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 mb-1.5 opacity-75" />
        <span className="text-xs font-medium text-[#064E2B] line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
