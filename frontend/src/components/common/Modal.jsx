import { useEffect } from 'react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer = null,
  size = 'md',
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fs-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        className={`fs-modal fs-modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fs-modal-title"
      >
        <div className="fs-modal-header">
          <div>
            <h2 id="fs-modal-title" className="fs-modal-title">
              {title}
            </h2>
            {subtitle && <p className="fs-modal-subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="fs-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="fs-modal-body">{children}</div>

        {footer && <div className="fs-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
