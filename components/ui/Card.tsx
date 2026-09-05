import React from 'react';
import { defaultDesignTokens } from '../../core/design';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  titleBarClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
  icon?: React.ReactNode;
}

const tokens = defaultDesignTokens;

/**
 * Card — componente base do Design System.
 * 
 * Estrutura: título opcional + corpo.
 * Usa tokens de design para garantir consistência visual.
 * 
 * Este componente é para uso interno do Design System.
 * Os componentes existentes continuam funcionando inalterados.
 */
export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  titleBarClassName = '',
  titleClassName = '',
  bodyClassName = '',
  icon,
}) => {
  const baseClasses = `${tokens.radius.md} ${tokens.shadow.lg} overflow-hidden border border-black`;
  
  return (
    <div className={`${baseClasses} ${className}`}>
      {title && (
        <div className={`h-8 px-3 flex items-center justify-between border-b border-black ${titleBarClassName}`}>
          <div className="flex items-center gap-2 min-w-0">
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className={`truncate ${titleClassName}`}>{title}</span>
          </div>
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
};

export default Card;
