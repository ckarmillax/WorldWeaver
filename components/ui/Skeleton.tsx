import React from 'react';
import { defaultDesignTokens } from '../../core/design';

interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string;
  height?: string;
  className?: string;
  count?: number;
}

const tokens = defaultDesignTokens;

/**
 * Skeleton — placeholder de carregamento animado.
 * 
 * Usado enquanto dados são carregados do IndexedDB.
 * Animação pulsante sutil que não distrai.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className = '',
  count = 1,
}) => {
  const baseClasses = `animate-pulse bg-current opacity-20 ${tokens.radius.sm}`;
  
  const variantClasses: Record<string, string> = {
    text: 'h-4 w-full',
    circular: 'rounded-full',
    rectangular: '',
  };
  
  const style: React.CSSProperties = {
    width: variant === 'circular' ? (width || '2.5rem') : width,
    height: variant === 'circular' ? (height || '2.5rem') : height,
  };
  
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${baseClasses} ${variantClasses[variant]} ${className}`}
          style={style}
        />
      ))}
    </>
  );
};

export default Skeleton;
