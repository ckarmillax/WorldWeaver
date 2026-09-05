import React, { useEffect } from 'react';
import { defaultDesignTokens } from '../../core/design';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  type: ToastType;
  message: string;
  duration?: number;
  onClose: () => void;
  className?: string;
}

const tokens = defaultDesignTokens;

const typeStyles: Record<ToastType, string> = {
  success: 'bg-green-600 text-white border-green-400',
  error: 'bg-red-600 text-white border-red-400',
  warning: 'bg-yellow-500 text-black border-yellow-600',
  info: 'bg-blue-600 text-white border-blue-400',
};

const typeIcons: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

/**
 * Toast — notificação temporária animada.
 * 
 * Aparece no canto superior direito com fade-in,
 * desaparece automaticamente após `duration` ms.
 */
export const Toast: React.FC<ToastProps> = ({
  type,
  message,
  duration = 4000,
  onClose,
  className = '',
}) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-[${tokens.zIndex.toast}] p-3 rounded-lg shadow-2xl flex items-center text-sm border animate-toast-in ${typeStyles[type]} ${className}`}
      role="status"
      aria-live="polite"
    >
      <span className="w-5 h-5 mr-2 flex-shrink-0 flex items-center justify-center">
        {typeIcons[type]}
      </span>
      <p className="flex-grow">{message}</p>
      <button
        onClick={onClose}
        className="ml-4 p-1 rounded-full hover:bg-black/10"
        aria-label="Fechar notificação"
      >
        ✕
      </button>
    </div>
  );
};

export default Toast;
