import React from 'react';
import { defaultDesignTokens } from '../../core/design';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const tokens = defaultDesignTokens;

/**
 * EmptyState — estado vazio para listas sem itens.
 * 
 * Mostra um ícone, título, descrição opcional e ação opcional
 * (ex: "Criar primeiro personagem").
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      {icon && (
        <div className="mb-4 opacity-50 text-4xl">
          {icon}
        </div>
      )}
      <h3 className={`${tokens.text.lg} ${tokens.weight.semibold} mb-2`}>
        {title}
      </h3>
      {description && (
        <p className={`${tokens.text.sm} opacity-70 max-w-sm mb-4`}>
          {description}
        </p>
      )}
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
