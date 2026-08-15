
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; // Adjusted path

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
  containerClassName?: string;
  placeholder?: string;
  themeStyles: ThemeModeStyles;
}

const Select: React.FC<SelectProps> = ({ label, id, error, options, className = '', containerClassName = '', themeStyles, ...props }) => {
  const labelStyle = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};

  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && <label htmlFor={id} className={`block text-sm font-medium mb-1 ${labelStyle}`} style={labelColorStyle}>{label}</label>}
      <select
        id={id}
        className={`${themeStyles.searchInputClasses} ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      >
        {props.placeholder && <option value="">{props.placeholder}</option>}
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}
    </div>
  );
};

export default Select;
