import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

/**
 * Full-screen image viewer.
 * - Arrows / swipe to move between photos, Escape to close
 * - Click (or the zoom button) to zoom in; move the mouse / drag a finger to look around
 */
export default function ImageViewer({ images, index, onClose, onChange, alt }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const open = index !== null && index >= 0;
  const count = images.length;

  const go = (step) => {
    setZoom(false);
    onChange((index + step + count) % count);
  };

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && count > 1) go(1);
      else if (e.key === 'ArrowLeft' && count > 1) go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  useEffect(() => setZoom(false), [index]);

  if (!open) return null;

  const moveOrigin = (clientX, clientY, el) => {
    const r = el.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100));
    setOrigin(`${x}% ${y}%`);
  };

  return createPortal(
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${alt} – photo ${index + 1} of ${count}`}>
      <div className="viewer-bar">
        <span className="viewer-count">
          {index + 1} / {count}
        </span>
        <div className="viewer-tools">
          <button type="button" className="viewer-btn" onClick={() => setZoom((z) => !z)} aria-label={zoom ? 'Zoom out' : 'Zoom in'}>
            {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
          </button>
          <button type="button" className="viewer-btn" onClick={onClose} aria-label="Close" ref={closeRef}>
            <X size={22} />
          </button>
        </div>
      </div>

      <div
        className="viewer-stage"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (zoom || touchX.current === null || count < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <img
          src={images[index]}
          alt={`${alt} – photo ${index + 1}`}
          className={`viewer-img ${zoom ? 'zoomed' : ''}`}
          style={{ transformOrigin: origin }}
          onClick={(e) => {
            moveOrigin(e.clientX, e.clientY, e.currentTarget);
            setZoom((z) => !z);
          }}
          onMouseMove={(e) => zoom && moveOrigin(e.clientX, e.clientY, e.currentTarget)}
          onTouchMove={(e) => zoom && moveOrigin(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget)}
          draggable={false}
        />

        {count > 1 && (
          <>
            <button type="button" className="viewer-nav prev" onClick={() => go(-1)} aria-label="Previous photo">
              <ChevronLeft size={28} />
            </button>
            <button type="button" className="viewer-nav next" onClick={() => go(1)} aria-label="Next photo">
              <ChevronRight size={28} />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="viewer-thumbs">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              className={`viewer-thumb ${i === index ? 'active' : ''}`}
              onClick={() => onChange(i)}
              aria-label={`Show photo ${i + 1}`}
            >
              <img src={img} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
}
