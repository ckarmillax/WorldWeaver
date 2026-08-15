
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; // Adjusted path

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  themeStyles: ThemeModeStyles;
}

const TextArea: React.FC<TextAreaProps> = ({ label, id, error, className = '', containerClassName = '', themeStyles, ...props }) => {
  const labelStyle = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};
  
  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && <label htmlFor={id} className={`block text-sm font-medium mb-1 ${labelStyle}`} style={labelColorStyle}>{label}</label>}
      <textarea
        id={id}
        rows={4}
        className={`${themeStyles.searchInputClasses} ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>}
    </div>
  );
};

export default TextArea;
