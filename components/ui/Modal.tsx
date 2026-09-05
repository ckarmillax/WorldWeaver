import React, { useEffect } from 'react';
import { defaultDesignTokens } from '../../core/design';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  closeOnOverlayClick?: boolean;
}

const tokens = defaultDesignTokens;

/**
 * Modal — componente base do Design System.
 * 
 * Usa tokens de design para garantir consistência visual.
 * Fecha com Escape e opcionalmente clicando no overlay.
 * 
 * Este componente é para uso interno do Design System.
 * Os componentes existentes continuam funcionando inalterados.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
  overlayClassName = '',
  closeOnOverlayClick = true,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[${tokens.zIndex.modal}] flex items-center justify-center p-4 bg-black/50 ${overlayClassName}`}
      onClick={closeOnOverlayClick ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`${tokens.radius.md} ${tokens.shadow.xl} border border-black max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="h-10 px-4 flex items-center justify-between border-b border-black flex-shrink-0">
            <h2 className={`${tokens.text.lg} ${tokens.weight.semibold} truncate`}>{title}</h2>
            <button
              onClick={onClose}
              className={`${tokens.radius.sm} p-1 hover:bg-black/10 ${tokens.transition.fast}`}
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>
        )}
        <div className="p-4 overflow-y-auto flex-grow">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
