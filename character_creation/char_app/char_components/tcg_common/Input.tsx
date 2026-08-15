

import React from 'react';
import { ThemeModeStyles } from '../../../../themes/defaultTheme';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  themeStyles: ThemeModeStyles;
}

const Input: React.FC<InputProps> = ({ label, id, error, className = '', containerClassName = 'mb-4', themeStyles, ...props }) => {
  const labelStyle = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};

  return (
    <div className={containerClassName}>
      {label && <label htmlFor={id} className={`block text-sm font-medium mb-1 ${labelStyle}`} style={labelColorStyle}>{label}</label>}
      <input
        id={id}
        className={`${themeStyles.searchInputClasses} ${error ? '!border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}
    </div>
  );
};

export default Input;
