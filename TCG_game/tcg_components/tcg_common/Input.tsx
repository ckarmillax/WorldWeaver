// DEPRECATED: This component's logic was duplicated into `character_creation/char_app/char_components/tcg_common/Input.tsx`
// to break the cross-module dependency between Character Studio and TCG Studio.
// This file is kept to avoid breaking TCG Studio's local imports but should be considered obsolete for future development.
// A proper fix would involve creating a shared component library.
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; // Adjusted path

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  themeStyles: ThemeModeStyles;
}

const Input: React.FC<InputProps> = ({ label, id, error, className = '', containerClassName = '', themeStyles, ...props }) => {
  const labelStyle = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};

  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && <label htmlFor={id} className={`block text-sm font-medium mb-1 ${labelStyle}`} style={labelColorStyle}>{label}</label>}
      <input
        id={id}
        className={`${themeStyles.searchInputClasses} ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}
    </div>
  );
};

export default Input;
