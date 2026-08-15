// DEPRECATED: This component's logic was duplicated into `character_creation/char_app/char_components/tcg_common/Button.tsx`
// to break the cross-module dependency between Character Studio and TCG Studio.
// This file is kept to avoid breaking TCG Studio's local imports but should be considered obsolete for future development.
// A proper fix would involve creating a shared component library.
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; 

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  themeStyles: ThemeModeStyles;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  children,
  themeStyles,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  ...props
}) => {
  let buttonClasses = '';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  switch (variant) {
    case 'primary':
      buttonClasses = themeStyles.primaryButtonClasses;
      break;
    case 'secondary':
      buttonClasses = themeStyles.secondaryButtonClasses;
      break;
    case 'danger':
      buttonClasses = `${themeStyles.secondaryButtonClasses} bg-red-600 hover:bg-red-700 active:bg-red-800 text-white border-red-700 hover:border-red-800 focus:ring-red-500`;
      break;
    case 'ghost':
      const baseStructuralClasses = themeStyles.secondaryButtonClasses
        .split(' ')
        .filter(cls => 
          !cls.startsWith('bg-') && 
          !cls.startsWith('hover:bg-') && 
          !cls.startsWith('active:bg-') &&
          !cls.startsWith('text-')
        )
        .join(' ');

      let textClassForGhost = '';
      if (themeStyles.text.startsWith('text-')) {
        textClassForGhost = themeStyles.text;
      }

      buttonClasses = `${baseStructuralClasses} bg-transparent ${textClassForGhost} hover:bg-gray-500/10 active:bg-gray-500/20`;
      break;
    default:
      buttonClasses = themeStyles.primaryButtonClasses;
  }

  let appliedSizeStyle = '';
  if (variant === 'danger' || variant === 'ghost' || !buttonClasses.includes('px-')) {
    appliedSizeStyle = sizeStyles[size];
  }

  return (
    <button
      className={`${buttonClasses} ${appliedSizeStyle} ${className} flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed`}
      disabled={isLoading || props.disabled}
      {...props}
      style={variant === 'ghost' && !themeStyles.text.startsWith('text-') ? { color: themeStyles.text, ...props.style } : props.style }
    >
      {isLoading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
             style={{ color: buttonClasses.includes('text-black') || (variant === 'ghost' && themeStyles.text === 'text-black') ? 'black' : 'white' }}
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {leftIcon && !isLoading && <span className="mr-1">{leftIcon}</span>}
      {children}
      {rightIcon && !isLoading && <span className="ml-1">{rightIcon}</span>}
    </button>
  );
};

export default Button;
