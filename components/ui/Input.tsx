import React from 'react';
import { defaultDesignTokens } from '../../core/design';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

const tokens = defaultDesignTokens;

/**
 * Input — componente base do Design System.
 * 
 * Usa tokens de design para garantir consistência visual.
 * 
 * Este componente é para uso interno do Design System.
 * Os componentes existentes continuam funcionando inalterados.
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => {
  const baseClasses = `block w-full ${tokens.radius.sm} border border-black leading-5 sm:text-sm focus:outline-none focus:ring-1 focus:ring-black ${tokens.shadow.sm} ${tokens.transition.fast}`;
  
  return (
    <div className="w-full">
      {label && (
        <label className={`${tokens.text.sm} ${tokens.weight.medium} block mb-1`}>
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60">
            {icon}
          </span>
        )}
        <input
          className={`${baseClasses} ${icon ? 'pl-8' : 'pl-3'} pr-3 py-1.5 ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className={`${tokens.text.xs} mt-1 text-red-500`}>{error}</p>
      )}
    </div>
  );
};

export default Input;
