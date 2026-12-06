import React, { useState } from 'react';
import { UserRound } from 'lucide-react';

interface ReportPhotoProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export const ReportPhoto: React.FC<ReportPhotoProps> = ({ src, alt, className = '' }) => {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  if (!src || failedSource === src) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt ? `${alt} unavailable` : undefined}
        aria-hidden={alt ? undefined : true}
        className={`report-photo report-photo-fallback ${className}`}
      >
        <UserRound className="report-photo-fallback-icon" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`report-photo ${className}`}
      decoding="async"
      onError={() => setFailedSource(src)}
    />
  );
};
