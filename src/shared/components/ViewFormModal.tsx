// components/shared/ViewFormModal.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { FormFile, FormField, FormFieldOption, Translations, FormFieldType, ViewFormModalProps } from '@/core/types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialDescriptionIcon, MaterialInfoIcon, MaterialCheckCircleIcon } from '@/shared/components/MaterialIcons';
import { updateItem, STORE_NAMES } from '@/core/utils/db'; 

const ANIMATION_DURATION = 300;
const TOAST_DURATION = 3000;

const ViewFormModal: React.FC<ViewFormModalProps> = ({
  isOpen,
  onClose,
  form,
  themeStyles,
  translations,
  activeUserId,
}) => {
  const [isRendered, setIsRendered] = useState(false);
  const [animationClasses, setAnimationClasses] = useState({ backdrop: '', modal: '' });
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [showSaveSuccessToast, setShowSaveSuccessToast] = useState(false);
  const [toastAnimationClass, setToastAnimationClass] = useState('');

  useEffect(() => {
    if (isOpen && form) {
      const initialData: Record<string, any> = {};
      if (form.currentData) { 
        Object.assign(initialData, form.currentData);
      }
      
      form.structure.forEach(field => {
        if (initialData[field.id] === undefined && field.config.defaultValue !== undefined) {
          initialData[field.id] = field.config.defaultValue;
        } else if (initialData[field.id] === undefined) { 
           if (field.type === 'checkbox' && field.config.options && field.config.options.length > 0) {
              initialData[field.id] = [];
           } else if (field.type === 'multiSelect') {
              initialData[field.id] = [];
           }
        }
      });
      setFormData(initialData);
      setIsRendered(true);
      requestAnimationFrame(() => {
        setAnimationClasses({ backdrop: 'animate-backdrop-open', modal: 'animate-modal-open' });
      });
    } else if (isRendered) {
      setAnimationClasses({ backdrop: 'animate-backdrop-close', modal: 'animate-modal-close' });
      setTimeout(() => {
        setIsRendered(false);
      }, ANIMATION_DURATION);
    }
  }, [isOpen, isRendered, form]);


  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEscKey);
    return () => document.removeEventListener('keydown', handleEscKey);
  }, [isOpen, onClose]);

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleCheckboxGroupChange = (fieldId: string, optionValue: string, checked: boolean) => {
    setFormData(prev => {
      const currentValues: string[] = prev[fieldId] || [];
      if (checked) {
        return { ...prev, [fieldId]: [...currentValues, optionValue] };
      } else {
        return { ...prev, [fieldId]: currentValues.filter(val => val !== optionValue) };
      }
    });
  };
  
  const handleMultiSelectChange = (fieldId: string, selectedOptions: HTMLCollectionOf<HTMLOptionElement>) => {
    const values = Array.from(selectedOptions).filter(option => option.selected).map(option => option.value);
    setFormData(prev => ({ ...prev, [fieldId]: values }));
  };

  const handleSaveData = async () => {
    if (!form || form.id === undefined) {
      // This case should ideally be handled by disabling the save button if form is null
      console.error(translations['general.errorEncountered'] || "Erro: Formulário não encontrado para salvar.");
      return;
    }
    if (activeUserId === null || activeUserId === undefined) {
      // This case should ideally be handled by disabling the save button
      console.error(translations['general.noActiveProfileError'] || "Nenhum perfil de usuário ativo. Não é possível salvar os dados do formulário.");
      return;
    }

    const updatedFormFile: FormFile = { 
      ...form, 
      currentData: formData,
      updatedAt: new Date().toISOString(),
    };

    try {
      await updateItem<FormFile>(STORE_NAMES.FORMS, updatedFormFile, activeUserId);
      setToastAnimationClass('animate-toast-in');
      setShowSaveSuccessToast(true);
      setTimeout(() => {
        setToastAnimationClass('animate-toast-out');
        setTimeout(() => setShowSaveSuccessToast(false), 300); // Wait for out animation
      }, TOAST_DURATION - 300);
    } catch (error) {
      console.error("Failed to save form data:", error);
      // Potentially show an error toast here as well
      alert((translations['general.errorPrefix'] || "Erro:") + " " + ((error as Error).message || "Falha ao salvar dados do formulário."));
    }
  };


  if (!isRendered && !isOpen) return null;
  if (!form) return null;

  const modalBg = themeStyles.cardClasses.includes('bg-opacity')
    ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100')
    : themeStyles.cardClasses;
  
  const modalTitle = translations['formLibrary.viewFormModal.title'] || "Visualizar Formulário";
  const closeButtonAriaLabel = translations['general.close'] || "Fechar";
  const inputBaseClasses = `${themeStyles.searchInputClasses} !py-1.5 !text-sm !pl-2.5 w-full`;
  const labelBaseClasses = `block text-xs font-medium mb-0.5 ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`;
  const labelColorStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};

  const renderFormField = (field: FormField) => {
    const fieldLabel = translations[field.labelKey] || field.label;
    const placeholder = translations[field.config.placeholderKey || ''] || field.config.placeholder || '';
    
    const commonInputProps = {
      id: field.id,
      name: field.id,
      placeholder: placeholder,
      required: field.config.required,
      className: inputBaseClasses,
      value: formData[field.id] === undefined ? '' : formData[field.id],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => handleInputChange(field.id, e.target.value),
    };
    
    const unsupportedFieldMessage = (
        <div className={`p-2 text-xs italic rounded opacity-70 ${themeStyles.dashboardSectionClasses} !bg-opacity-30`} style={{ borderColor: 'transparent' }}>
            <MaterialInfoIcon className="w-3 h-3 mr-1 inline-block align-middle"/>
            { (translations['formLibrary.viewFormModal.unsupportedField'] || 'Campo "{fieldType}": Interação não disponível nesta visualização.')
                .replace('{fieldType}', translations[`formCreator.field.${field.type}.label`] || field.type)
            }
        </div>
    );

    switch (field.type) {
      case 'textInput':
      case 'currencyInput':
      case 'maskedInput':
      case 'passwordField':
      case 'urlInput':
      case 'emailInput':
      case 'telInput':
        return <input type={field.type === 'passwordField' ? 'password' : 'text'} {...commonInputProps} minLength={field.config.minLength} maxLength={field.config.maxLength} />;
      case 'textarea':
        return <textarea {...commonInputProps} rows={field.config.rows || 3} minLength={field.config.minLength} maxLength={field.config.maxLength} />;
      case 'numberInput':
        return <input type="number" {...commonInputProps} min={field.config.min} max={field.config.max} step={field.config.step} />;
      case 'datePicker':
        return <input type="date" {...commonInputProps} />;
      case 'timePicker':
        return <input type="time" {...commonInputProps} />;
      case 'datetimePicker':
        return <input type="datetime-local" {...commonInputProps} />;
      case 'monthPicker':
        return <input type="month" {...commonInputProps} />;
      case 'weekPicker':
        return <input type="week" {...commonInputProps} />;
      case 'colorPicker':
        return <input type="color" {...commonInputProps} className={`${inputBaseClasses} !h-10`} />;
      case 'rangeSlider':
        return (
          <div className="flex items-center space-x-2">
            <input type="range" {...commonInputProps} min={field.config.min} max={field.config.max} step={field.config.step} className="flex-grow appearance-none h-2 rounded-lg bg-opacity-50" style={{backgroundColor: themeStyles.primaryButtonClasses.includes('bg-indigo-600') ? 'rgba(79,70,229,0.5)' : 'rgba(128,128,128,0.5)' }}/>
            <span className="text-xs w-10 text-right">{formData[field.id] || field.config.defaultValue || field.config.min || 0}</span>
          </div>
        );
      case 'checkbox': 
        if (!field.config.options || field.config.options.length === 0) return unsupportedFieldMessage;
        return (
          <div className="space-y-1 mt-1">
            {field.config.options.map(opt => (
              <label key={opt.id} className={`flex items-center text-xs ${labelBaseClasses}`} style={labelColorStyle}>
                <input
                  type="checkbox"
                  name={field.id}
                  value={opt.value}
                  checked={(formData[field.id] as string[] || []).includes(opt.value)}
                  onChange={(e) => handleCheckboxGroupChange(field.id, opt.value, e.target.checked)}
                  className={`mr-1.5 h-3.5 w-3.5 rounded focus:ring-opacity-50 ${themeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${themeStyles.text.startsWith('text-white') || themeStyles.text === '#FFFFFF' ? 'text-indigo-300 border-gray-600' : 'text-indigo-600 border-gray-300'}`}
                />
                {translations[opt.labelKey || ''] || opt.label}
              </label>
            ))}
          </div>
        );
      case 'radio':
        if (!field.config.options || field.config.options.length === 0) return unsupportedFieldMessage;
        return (
          <div className="space-y-1 mt-1">
            {field.config.options.map(opt => (
              <label key={opt.id} className={`flex items-center text-xs ${labelBaseClasses}`} style={labelColorStyle}>
                <input
                  type="radio"
                  name={field.id}
                  value={opt.value}
                  checked={formData[field.id] === opt.value}
                  onChange={(e) => handleInputChange(field.id, e.target.value)}
                   className={`mr-1.5 h-3.5 w-3.5 focus:ring-opacity-50 ${themeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${themeStyles.text.startsWith('text-white') || themeStyles.text === '#FFFFFF' ? 'text-indigo-300 border-gray-600' : 'text-indigo-600 border-gray-300'}`}
                />
                {translations[opt.labelKey || ''] || opt.label}
              </label>
            ))}
          </div>
        );
      case 'dropdown':
        if (!field.config.options) return unsupportedFieldMessage;
        return (
          <select {...commonInputProps} value={formData[field.id] || (field.config.defaultValue !== undefined ? field.config.defaultValue : '')} >
            {placeholder && <option value="">{placeholder}</option>}
            {field.config.options.map(opt => (
              <option key={opt.id} value={opt.value}>{translations[opt.labelKey || ''] || opt.label}</option>
            ))}
          </select>
        );
      case 'multiSelect':
        if (!field.config.options) return unsupportedFieldMessage;
        return (
            <select 
              {...commonInputProps}
              multiple
              value={formData[field.id] || []}
              onChange={(e) => handleMultiSelectChange(field.id, e.target.options)}
              className={`${inputBaseClasses} h-auto`} 
            >
              {field.config.options.map(opt => (
                <option key={opt.id} value={opt.value}>{translations[opt.labelKey || ''] || opt.label}</option>
              ))}
            </select>
        );
      case 'switchToggle':
        return (
           <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              id={field.id}
              name={field.id}
              checked={!!formData[field.id]}
              onChange={(e) => handleInputChange(field.id, e.target.checked)}
              className="sr-only peer"
            />
            <div className={`relative w-9 h-5 rounded-full peer 
                            ${themeStyles.secondaryButtonClasses.includes('bg-gray-700') || themeStyles.secondaryButtonClasses.includes('dark:bg-gray-700') || themeStyles.secondaryButtonClasses.includes('bg-neutral-700') || themeStyles.secondaryButtonClasses.includes('bg-slate-700') ? 'bg-gray-600' : 'bg-gray-300'} 
                            peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full 
                            peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-[2px] after:start-[2px] 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-4 after:w-4 after:transition-all dark:border-gray-600 
                            peer-checked:${themeStyles.primaryButtonClasses.match(/bg-\S+/)?.[0] || 'bg-indigo-600'}`}>
            </div>
          </label>
        );
      case 'sectionTitle':
        const TitleTag = `h${Math.max(1, Math.min(6, field.config.level || 2)) as 2|3|4|5|6}` as keyof React.JSX.IntrinsicElements;
        return <TitleTag className={`mt-3 mb-1 font-semibold ${field.config.level === 2 ? 'text-base' : field.config.level === 3 ? 'text-sm' : 'text-xs'} ${themeStyles.dashboardSectionHeaderTextClasses.split(' ').filter(c => !c.startsWith('text-')).join(' ')}`} style={{color: 'inherit'}}>{translations[field.config.textKey || ''] || field.config.text || field.label}</TitleTag>;
      case 'divider':
        return <hr className={`my-2 ${themeStyles.text.startsWith('text-white') ? 'border-gray-600' : 'border-gray-300'}`} />;
      case 'helperText':
        return <p className="text-xs opacity-70 mt-0.5">{translations[field.config.textKey || ''] || field.config.text}</p>;
      
      case 'fileUpload':
      case 'imageUpload':
      case 'videoUpload':
      case 'audioUpload':
      case 'dragDropUpload':
      case 'autocomplete': 
      case 'rangeSliderAdvanced':
      case 'rating':
      case 'knobDial':
      case 'mapLocationPicker':
      case 'magicalTooltip':
      case 'stepper':
      case 'accordionSection':
      case 'conditionalFields':
      case 'repeaterField':
      case 'voiceInput':
      case 'cameraCapture':
      case 'videoCapture':
      case 'audioRecorder':
      case 'qrBarcodeScanner':
      case 'handwritingInput':
      case 'searchField':
      case 'commandPalette':
      case 'joystickInput':
      case 'captcha':
      case 'consentCheckbox': 
      case 'tabsLayout':
      case 'gridLayout':
      case 'validationMessages':
        return unsupportedFieldMessage;
      default:
        const _exhaustiveCheck: never = field.type;
        return <p className="text-xs text-red-500">Tipo de campo desconhecido: {field.type}</p>;
    }
  };


  return (
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4 ${animationClasses.backdrop}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-form-modal-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-lg flex flex-col max-h-[85vh] shadow-2xl relative`} // Added relative for toast positioning
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="view-form-modal-title" className="font-bold text-sm flex items-center truncate">
            <MaterialDescriptionIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate" title={`${modalTitle}: ${form.name}`}>{modalTitle}: {form.name}</span>
          </h3>
          <button
            onClick={onClose}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={closeButtonAriaLabel}
            title={closeButtonAriaLabel}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-5 sm:p-6 flex-grow ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''} overflow-y-auto custom-scrollbar relative`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
          {showSaveSuccessToast && (
            <div
                className={`absolute top-3 left-1/2 -translate-x-1/2 z-50 p-3 rounded-md shadow-lg flex items-center text-sm
                            ${toastAnimationClass}
                            ${themeStyles.bodyBg.includes('dark') || themeStyles.bodyBg.startsWith('#0') || themeStyles.bodyBg.startsWith('#1') || themeStyles.bodyBg.startsWith('#2') 
                                ? 'bg-green-700 text-white border border-green-500' 
                                : 'bg-green-100 text-green-800 border border-green-300'
                            }`}
                role="status"
                aria-live="polite"
            >
                <MaterialCheckCircleIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                <div>
                    <p className="font-semibold">{translations['formLibrary.viewFormModal.saveSuccessTitle'] || "Sucesso!"}</p>
                    <p>{translations['formLibrary.viewFormModal.saveSuccess'] || "Dados do formulário salvos com sucesso!"}</p>
                </div>
            </div>
          )}
          {form.structure.length > 0 ? (
            <form className="space-y-3">
              {form.structure.map((field, index) => (
                <div key={field.id} className={`${(field.type === 'sectionTitle' || field.type === 'divider') ? '' : `${themeStyles.dashboardSectionClasses} !p-2.5 !shadow-sm`}`}>
                  { (field.type !== 'sectionTitle' && field.type !== 'divider' && field.type !== 'helperText') && (
                     <label htmlFor={field.id} className={`${labelBaseClasses} font-medium !text-xs`} style={labelColorStyle}>
                        {translations[field.labelKey] || field.label}
                        {field.config.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                  )}
                  {renderFormField(field)}
                </div>
              ))}
            </form>
          ) : (
            <p className="text-center opacity-70 py-8">{translations['formLibrary.viewFormModal.emptyForm'] || "Este formulário não possui campos definidos."}</p>
          )}
        </div>
         <div className={`p-3 border-t ${themeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-700/50' } flex justify-end space-x-3`}>
            <button
                onClick={handleSaveData}
                className={`${themeStyles.primaryButtonClasses} px-4 py-1.5 text-sm`}
                aria-label={translations['general.save'] || "Salvar"}
                disabled={activeUserId === null || activeUserId === undefined}
            >
                {translations['general.save'] || "Salvar"}
            </button>
            <button
                onClick={onClose}
                className={`${themeStyles.secondaryButtonClasses} px-4 py-1.5 text-sm`}
                aria-label={closeButtonAriaLabel}
            >
                {translations['general.close'] || "Fechar"}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ViewFormModal;