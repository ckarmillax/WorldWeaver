import React from 'react';
import { defaultDesignTokens } from '../../core/design';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const tokens = defaultDesignTokens;

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
};

/**
 * Button — componente base do Design System.
 * 
 * Usa tokens de design para garantir consistência visual.
 * As cores finais são aplicadas pelo tema ativo via classes Tailwind.
 * 
 * Este componente é para uso interno do Design System.
 * Os componentes existentes continuam funcionando inalterados.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const baseClasses = `${tokens.radius.sm} ${tokens.weight.medium} ${tokens.transition.fast} focus:outline-none focus:ring-1 focus:ring-black border border-black ${tokens.shadow.sm} hover:shadow-[1px_1px_0px_0px_black] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transform disabled:opacity-50 disabled:cursor-not-allowed`;
  
  const sizeClass = sizeClasses[size];
  
  return (
    <button
      className={`${baseClasses} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
