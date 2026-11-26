import { useEffect, useState } from 'react';
import placeholder from '../assets/placeholder.svg';

/**
 * <img> that automatically swaps to a polished local placeholder
 * if the remote image is missing or fails to load.
 */
export default function SmartImage({ src, alt, className = '', loading = 'lazy', ...rest }) {
  const [currentSrc, setCurrentSrc] = useState(src || placeholder);

  // When the src prop changes (e.g. gallery click), show the new image
  useEffect(() => {
    setCurrentSrc(src || placeholder);
  }, [src]);

  return (
    <img
      src={currentSrc}
      alt={alt || 'Furniture image'}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => {
        if (currentSrc !== placeholder) setCurrentSrc(placeholder);
      }}
      {...rest}
    />
  );
}
