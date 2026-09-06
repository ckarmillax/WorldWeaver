

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { FormFile, FormField, FormFieldType, FormFieldOption, Translations } from '@/core/types'; 
import { addItem, updateItem, getItemById, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import {
  MaterialEditNoteIcon, MaterialRuleIcon, MaterialFileUploadIcon, MaterialToggleOnIcon,
  MaterialListAltIcon, MaterialMicIcon, MaterialBuildIcon, MaterialTextFieldsIcon,
  MaterialShortTextIcon, MaterialSubjectIcon, MaterialNumbersIcon, MaterialEventIcon,
  MaterialRadioButtonCheckedIcon, MaterialCheckBoxIcon, MaterialArrowDropDownCircleIcon,
  MaterialDeleteIcon, MaterialAddIcon, MaterialDragHandleIcon, MaterialScheduleIcon,
  MaterialCalendarMonthIcon, MaterialCalendarViewWeekIcon, MaterialTuneIcon,
  MaterialAttachMoneyIcon, MaterialFingerprintIcon, MaterialPasswordIcon, MaterialPaletteIcon, MaterialLinkIcon,
  MaterialAlternateEmailIcon, MaterialPhoneIcon, MaterialPlaylistAddCheckIcon, MaterialImageSearchIcon,
  MaterialImageIcon, MaterialVideoCameraBackIcon, MaterialAudiotrackIcon, MaterialCloudUploadIcon,
  MaterialLinearScaleIcon, MaterialStarRateIcon, MaterialAdjustIcon, MaterialMyLocationIcon,
  MaterialSwapHorizIcon, MaterialViewDayIcon, MaterialFilterListIcon, MaterialRepeatIcon,
  MaterialKeyboardVoiceIcon, MaterialPhotoCameraIcon, MaterialVideocamIcon, MaterialQrCodeScannerIcon,
  MaterialGestureIcon, MaterialFindInPageIcon, MaterialKeyboardCommandKeyIcon, MaterialSmartToyIcon,
  MaterialSecurityIcon, MaterialVerifiedUserIcon, MaterialTabIcon, MaterialViewColumnIcon, MaterialTitleIcon,
  MaterialHorizontalRuleIcon, MaterialInfoIcon, MaterialReportProblemIcon, MaterialDataObjectIcon, MaterialDialpadIcon,
  MaterialCheckBoxOutlineBlankIcon, MaterialEditAttributesIcon, MaterialQuestionMarkIcon, 
  MaterialExpandMoreIcon, MaterialExpandLessIcon, // Added icons
} from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';


interface FormCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: (message?: string) => void;
  activeUserId: number | null; 
  editingFormFileId?: number | null;
  setEditingFormFileId?: (id: number | null) => void;
}

interface ChipCategory {
  name: string; 
  nameKey: string;
  categoryIcon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string; style?: React.CSSProperties }>;
  fields: {
    type: FormFieldType;
    labelKey: string; 
    fieldIcon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string; style?: React.CSSProperties }>;
    descriptionKey: string; 
    defaultConfig: Partial<FormField['config']>;
  }[];
}

const formatFieldTypeLabel = (type: FormFieldType): string => {
  let formatted = type.replace(/([A-Z])/g, ' $1').trim();
  formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  return formatted;
};

// ... (formFieldCategories remains the same)
const formFieldCategories: ChipCategory[] = [
  {
    nameKey: "formCreator.category.directInput", name: "Entrada de Dados Direta",
    categoryIcon: MaterialEditNoteIcon,
    fields: [
      { type: 'textInput', labelKey: "formCreator.field.textInput.label", fieldIcon: MaterialShortTextIcon, descriptionKey: "formCreator.field.textInput.description", defaultConfig: { placeholderKey: "formCreator.field.textInput.placeholder", required: false } },
      { type: 'textarea', labelKey: "formCreator.field.textarea.label", fieldIcon: MaterialSubjectIcon, descriptionKey: "formCreator.field.textarea.description", defaultConfig: { placeholderKey: "formCreator.field.textarea.placeholder", required: false, rows: 3 } },
      { type: 'numberInput', labelKey: "formCreator.field.numberInput.label", fieldIcon: MaterialNumbersIcon, descriptionKey: "formCreator.field.numberInput.description", defaultConfig: { placeholder: "0", required: false, min:0 } },
      { type: 'datePicker', labelKey: "formCreator.field.datePicker.label", fieldIcon: MaterialEventIcon, descriptionKey: "formCreator.field.datePicker.description", defaultConfig: { required: false } },
      { type: 'timePicker', labelKey: "formCreator.field.timePicker.label", fieldIcon: MaterialScheduleIcon, descriptionKey: "formCreator.field.timePicker.description", defaultConfig: { required: false } },
      { type: 'datetimePicker', labelKey: "formCreator.field.datetimePicker.label", fieldIcon: MaterialSwapHorizIcon, descriptionKey: "formCreator.field.datetimePicker.description", defaultConfig: { required: false } },
      { type: 'monthPicker', labelKey: "formCreator.field.monthPicker.label", fieldIcon: MaterialCalendarMonthIcon, descriptionKey: "formCreator.field.monthPicker.description", defaultConfig: { required: false } },
      { type: 'weekPicker', labelKey: "formCreator.field.weekPicker.label", fieldIcon: MaterialCalendarViewWeekIcon, descriptionKey: "formCreator.field.weekPicker.description", defaultConfig: { required: false } },
      { type: 'rangeSlider', labelKey: "formCreator.field.rangeSlider.label", fieldIcon: MaterialTuneIcon, descriptionKey: "formCreator.field.rangeSlider.description", defaultConfig: { min: 0, max: 100, step: 1, defaultValue: 50 } },
      { type: 'currencyInput', labelKey: "formCreator.field.currencyInput.label", fieldIcon: MaterialAttachMoneyIcon, descriptionKey: "formCreator.field.currencyInput.description", defaultConfig: { placeholder: "R$ 0,00", currencySymbol: "R$" } },
      { type: 'maskedInput', labelKey: "formCreator.field.maskedInput.label", fieldIcon: MaterialFingerprintIcon, descriptionKey: "formCreator.field.maskedInput.description", defaultConfig: { placeholder: "(99) 99999-9999", mask: "(99) 99999-9999" } },
      { type: 'passwordField', labelKey: "formCreator.field.passwordField.label", fieldIcon: MaterialPasswordIcon, descriptionKey: "formCreator.field.passwordField.description", defaultConfig: { placeholder: "********" } },
      { type: 'colorPicker', labelKey: "formCreator.field.colorPicker.label", fieldIcon: MaterialPaletteIcon, descriptionKey: "formCreator.field.colorPicker.description", defaultConfig: { defaultValue: "#FFFFFF" } },
      { type: 'urlInput', labelKey: "formCreator.field.urlInput.label", fieldIcon: MaterialLinkIcon, descriptionKey: "formCreator.field.urlInput.description", defaultConfig: { placeholder: "https://example.com" } },
      { type: 'emailInput', labelKey: "formCreator.field.emailInput.label", fieldIcon: MaterialAlternateEmailIcon, descriptionKey: "formCreator.field.emailInput.description", defaultConfig: { placeholder: "nome@email.com" } },
      { type: 'telInput', labelKey: "formCreator.field.telInput.label", fieldIcon: MaterialPhoneIcon, descriptionKey: "formCreator.field.telInput.description", defaultConfig: { placeholder: "(XX) XXXXX-XXXX" } },
    ]
  },
  {
    nameKey: "formCreator.category.selection", name: "Seleção Única ou Múltipla",
    categoryIcon: MaterialRuleIcon,
    fields: [
      { type: 'radio', labelKey: "formCreator.field.radio.label", fieldIcon: MaterialRadioButtonCheckedIcon, descriptionKey: "formCreator.field.radio.description", defaultConfig: { required: false, options: [{id: 'opt1_radio', value: 'opt1', label: 'Opção 1', labelKey: 'formCreator.field.radio.option1.label'}] } },
      { type: 'checkbox', labelKey: "formCreator.field.checkbox.label", fieldIcon: MaterialCheckBoxIcon, descriptionKey: "formCreator.field.checkbox.description", defaultConfig: { required: false, options: [{id: 'chk1_checkbox', value: 'check1', label: 'Item 1', labelKey: 'formCreator.field.checkbox.item1.label'}] } },
      { type: 'dropdown', labelKey: "formCreator.field.dropdown.label", fieldIcon: MaterialArrowDropDownCircleIcon, descriptionKey: "formCreator.field.dropdown.description", defaultConfig: { required: false, options: [{id: 'sel1_dropdown', value: 'sel1', label: 'Seleção 1', labelKey: 'formCreator.field.dropdown.selection1.label'}], multiple: false } },
      { type: 'multiSelect', labelKey: "formCreator.field.multiSelect.label", fieldIcon: MaterialPlaylistAddCheckIcon, descriptionKey: "formCreator.field.multiSelect.description", defaultConfig: { required: false, options: [{id: 'tag1_multiselect', value: 'tag1', label: 'Tag 1', labelKey: 'formCreator.field.multiSelect.tag1.label'}], placeholderKey:"formCreator.field.multiSelect.placeholder" } },
      { type: 'autocomplete', labelKey: "formCreator.field.autocomplete.label", fieldIcon: MaterialImageSearchIcon, descriptionKey: "formCreator.field.autocomplete.description", defaultConfig: { placeholderKey: "formCreator.field.autocomplete.placeholder", options: [], allowCustomValue: true } },
    ]
  },
    {
    nameKey: "formCreator.category.uploads", name: "Uploads e Arquivos",
    categoryIcon: MaterialFileUploadIcon,
    fields: [
      { type: 'fileUpload', labelKey: "formCreator.field.fileUpload.label", fieldIcon: MaterialFileUploadIcon, descriptionKey: "formCreator.field.fileUpload.description", defaultConfig: { fileTypes: "*/*", multiple: false } },
      { type: 'imageUpload', labelKey: "formCreator.field.imageUpload.label", fieldIcon: MaterialImageIcon, descriptionKey: "formCreator.field.imageUpload.description", defaultConfig: { fileTypes: "image/*", multiple: false } },
      { type: 'videoUpload', labelKey: "formCreator.field.videoUpload.label", fieldIcon: MaterialVideoCameraBackIcon, descriptionKey: "formCreator.field.videoUpload.description", defaultConfig: { fileTypes: "video/*", multiple: false } },
      { type: 'audioUpload', labelKey: "formCreator.field.audioUpload.label", fieldIcon: MaterialAudiotrackIcon, descriptionKey: "formCreator.field.audioUpload.description", defaultConfig: { fileTypes: "audio/*", multiple: false } },
      { type: 'dragDropUpload', labelKey: "formCreator.field.dragDropUpload.label", fieldIcon: MaterialCloudUploadIcon, descriptionKey: "formCreator.field.dragDropUpload.description", defaultConfig: { fileTypes: "*/*", multiple: true } },
    ]
  },
  {
    nameKey: "formCreator.category.interactive", name: "Interativos e Controles",
    categoryIcon: MaterialToggleOnIcon,
    fields: [
      { type: 'switchToggle', labelKey: "formCreator.field.switchToggle.label", fieldIcon: MaterialToggleOnIcon, descriptionKey: "formCreator.field.switchToggle.description", defaultConfig: { defaultChecked: false } },
      { type: 'rangeSliderAdvanced', labelKey: "formCreator.field.rangeSliderAdvanced.label", fieldIcon: MaterialLinearScaleIcon, descriptionKey: "formCreator.field.rangeSliderAdvanced.description", defaultConfig: { min:0, max:100, defaultValue: [20, 80] } },
      { type: 'rating', labelKey: "formCreator.field.rating.label", fieldIcon: MaterialStarRateIcon, descriptionKey: "formCreator.field.rating.description", defaultConfig: { numberOfStars: 5, iconType: 'star', defaultValue: 0 } },
      { type: 'knobDial', labelKey: "formCreator.field.knobDial.label", fieldIcon: MaterialAdjustIcon, descriptionKey: "formCreator.field.knobDial.description", defaultConfig: { min:0, max:100, defaultValue: 50, step:1 } },
      { type: 'mapLocationPicker', labelKey: "formCreator.field.mapLocationPicker.label", fieldIcon: MaterialMyLocationIcon, descriptionKey: "formCreator.field.mapLocationPicker.description", defaultConfig: { } },
    ]
  },
   {
    nameKey: "formCreator.category.logical", name: "Campos Lógicos e Condicionais",
    categoryIcon: MaterialListAltIcon,
    fields: [
      { type: 'stepper', labelKey: "formCreator.field.stepper.label", fieldIcon: MaterialSwapHorizIcon, descriptionKey: "formCreator.field.stepper.description", defaultConfig: { orientation: 'horizontal' } },
      { type: 'accordionSection', labelKey: "formCreator.field.accordionSection.label", fieldIcon: MaterialViewDayIcon, descriptionKey: "formCreator.field.accordionSection.description", defaultConfig: { textKey: "formCreator.field.accordionSection.defaultText" } },
      { type: 'conditionalFields', labelKey: "formCreator.field.conditionalFields.label", fieldIcon: MaterialFilterListIcon, descriptionKey: "formCreator.field.conditionalFields.description", defaultConfig: { } },
      { type: 'repeaterField', labelKey: "formCreator.field.repeaterField.label", fieldIcon: MaterialRepeatIcon, descriptionKey: "formCreator.field.repeaterField.description", defaultConfig: { } },
    ]
  },
  {
    nameKey: "formCreator.category.advancedInput", name: "Entrada Avançada ou Sensorial",
    categoryIcon: MaterialKeyboardVoiceIcon,
    fields: [
      { type: 'voiceInput', labelKey: "formCreator.field.voiceInput.label", fieldIcon: MaterialMicIcon, descriptionKey: "formCreator.field.voiceInput.description", defaultConfig: { } },
      { type: 'cameraCapture', labelKey: "formCreator.field.cameraCapture.label", fieldIcon: MaterialPhotoCameraIcon, descriptionKey: "formCreator.field.cameraCapture.description", defaultConfig: { } },
      { type: 'videoCapture', labelKey: "formCreator.field.videoCapture.label", fieldIcon: MaterialVideocamIcon, descriptionKey: "formCreator.field.videoCapture.description", defaultConfig: { } },
      { type: 'audioRecorder', labelKey: "formCreator.field.audioRecorder.label", fieldIcon: MaterialMicIcon, descriptionKey: "formCreator.field.audioRecorder.description", defaultConfig: { } },
      { type: 'qrBarcodeScanner', labelKey: "formCreator.field.qrBarcodeScanner.label", fieldIcon: MaterialQrCodeScannerIcon, descriptionKey: "formCreator.field.qrBarcodeScanner.description", defaultConfig: { } },
      { type: 'handwritingInput', labelKey: "formCreator.field.handwritingInput.label", fieldIcon: MaterialGestureIcon, descriptionKey: "formCreator.field.handwritingInput.description", defaultConfig: { } },
    ]
  },
  {
    nameKey: "formCreator.category.functional", name: "Outros Componentes Funcionais",
    categoryIcon: MaterialBuildIcon,
    fields: [
      { type: 'searchField', labelKey: "formCreator.field.searchField.label", fieldIcon: MaterialFindInPageIcon, descriptionKey: "formCreator.field.searchField.description", defaultConfig: { placeholderKey: "formCreator.field.searchField.placeholder" } },
      { type: 'commandPalette', labelKey: "formCreator.field.commandPalette.label", fieldIcon: MaterialKeyboardCommandKeyIcon, descriptionKey: "formCreator.field.commandPalette.description", defaultConfig: { } },
      { type: 'joystickInput', labelKey: "formCreator.field.joystickInput.label", fieldIcon: MaterialSmartToyIcon, descriptionKey: "formCreator.field.joystickInput.description", defaultConfig: { } }, 
      { type: 'captcha', labelKey: "formCreator.field.captcha.label", fieldIcon: MaterialSecurityIcon, descriptionKey: "formCreator.field.captcha.description", defaultConfig: { captchaType: 'reCaptcha' } },
      { type: 'consentCheckbox', labelKey: "formCreator.field.consentCheckbox.label", fieldIcon: MaterialVerifiedUserIcon, descriptionKey: "formCreator.field.consentCheckbox.description", defaultConfig: { required: true, textKey: "formCreator.field.consentCheckbox.defaultText" } },
    ]
  },
  {
    nameKey: "formCreator.category.layout", name: "Organização e Layout",
    categoryIcon: MaterialTextFieldsIcon,
    fields: [
      { type: 'tabsLayout', labelKey: "formCreator.field.tabsLayout.label", fieldIcon: MaterialTabIcon, descriptionKey: "formCreator.field.tabsLayout.description", defaultConfig: { tabsConfig: [{id: 'tab1', title:'Tab 1', titleKey: 'formCreator.field.tabsLayout.defaultTabTitle'}] } },
      { type: 'gridLayout', labelKey: "formCreator.field.gridLayout.label", fieldIcon: MaterialViewColumnIcon, descriptionKey: "formCreator.field.gridLayout.description", defaultConfig: { columns: 2 } },
      { type: 'sectionTitle', labelKey: "formCreator.field.sectionTitle.label", fieldIcon: MaterialTitleIcon, descriptionKey: "formCreator.field.sectionTitle.description", defaultConfig: { textKey: "formCreator.field.sectionTitle.defaultText", level: 2 } },
      { type: 'divider', labelKey: "formCreator.field.divider.label", fieldIcon: MaterialHorizontalRuleIcon, descriptionKey: "formCreator.field.divider.description", defaultConfig: { orientation: 'horizontal' } },
      { type: 'helperText', labelKey: "formCreator.field.helperText.label", fieldIcon: MaterialInfoIcon, descriptionKey: "formCreator.field.helperText.description", defaultConfig: { textKey: "formCreator.field.helperText.defaultText", displayAsTooltip: false } },
      { type: 'validationMessages', labelKey: "formCreator.field.validationMessages.label", fieldIcon: MaterialReportProblemIcon, descriptionKey: "formCreator.field.validationMessages.description", defaultConfig: { } }, 
    ]
  },
  {
    nameKey: "formCreator.category.advancedElements", name: "Elementos Avançados", // New Category
    categoryIcon: MaterialDataObjectIcon, // Reusing existing icon
    fields: [
      { 
        type: 'magicalTooltip', 
        labelKey: "formCreator.field.magicalTooltip.label", 
        fieldIcon: MaterialQuestionMarkIcon, // Using question mark for info/tooltip
        descriptionKey: "formCreator.field.magicalTooltip.description", 
        defaultConfig: { 
          buttonTextKey: "formCreator.field.magicalTooltip.defaultButtonText", 
          tooltipMessageKey: "formCreator.field.magicalTooltip.defaultTooltipText" 
        } 
      },
    ]
  }
];


const FormCreator: React.FC<FormCreatorProps> = ({ currentThemeStyles, translations, onGoBack, activeUserId, editingFormFileId, setEditingFormFileId }) => {
  const [formName, setFormName] = useState('');
  const [formStructure, setFormStructure] = useState<FormField[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFieldConfig, setActiveFieldConfig] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<{name: string, structure: FormField[]} | null>(null);
  const [isFieldsPanelExpanded, setIsFieldsPanelExpanded] = useState(false); // Default to collapsed

  useEffect(() => {
    if (editingFormFileId && activeUserId) {
      setIsLoading(true);
      getItemById<FormFile>(STORE_NAMES.FORMS, editingFormFileId)
        .then(formFile => {
          if (formFile && formFile.userId === activeUserId) {
            setFormName(formFile.name);
            setFormStructure(formFile.structure);
            setInitialFormStateForEdit({ name: formFile.name, structure: formFile.structure });
          } else {
            setError(translations['formCreator.error.formNotFoundOrAccessDenied'] || 'Formulário não encontrado ou acesso negado.');
            if (setEditingFormFileId) setEditingFormFileId(null); // Reset editing ID
          }
        })
        .catch(err => setError(`${translations['formCreator.error.loadFailed'] || 'Falha ao carregar formulário:'} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormName('');
      setFormStructure([]);
      setInitialFormStateForEdit(null);
    }
  }, [editingFormFileId, activeUserId, translations, setEditingFormFileId]);


  const addField = (type: FormFieldType, defaultConfig: Partial<FormField['config']>) => {
    const fieldMeta = formFieldCategories.flatMap(cat => cat.fields).find(f => f.type === type);
    const newFieldId = `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newField: FormField = {
      id: newFieldId,
      type,
      label: translations[fieldMeta?.labelKey || `formCreator.field.${type}.label`] || `${translations['formCreator.fieldLabel.default'] || 'Campo'} (${formatFieldTypeLabel(type)})`, 
      labelKey: fieldMeta?.labelKey || `formField.dynamicLabel.${type}.${newFieldId.slice(-5)}`,
      config: { ...defaultConfig },
    };
    setFormStructure(prev => [...prev, newField]);
    setActiveFieldConfig(newField.id); 
  };

  const removeField = (id: string) => {
    setFormStructure(prev => prev.filter(field => field.id !== id));
    if (activeFieldConfig === id) {
      setActiveFieldConfig(null);
    }
  };
  
  const updateFieldConfigProperty = (fieldId: string, property: keyof FormField['config'], value: any) => {
    setFormStructure(prev => prev.map(field =>
      field.id === fieldId ? { ...field, config: { ...field.config, [property]: value } } : field
    ));
  };

  const updateFieldLabel = (id: string, newLabel: string) => {
    setFormStructure(prev => prev.map(field =>
      field.id === id ? { ...field, label: newLabel } : field
    ));
  };

  const updateFieldOption = (fieldId: string, optionId: string, property: 'label' | 'value' | 'labelKey', value: string) => {
    setFormStructure(prevStructure => prevStructure.map(field => {
      if (field.id === fieldId && field.config.options) {
        const updatedOptions = field.config.options.map(opt =>
          opt.id === optionId ? { ...opt, [property]: value } : opt
        );
        return { ...field, config: { ...field.config, options: updatedOptions } };
      }
      return field;
    }));
  };
  
  const addFieldOption = (fieldId: string) => {
    setFormStructure(prevStructure => prevStructure.map(field => {
      if (field.id === fieldId) {
        const optionCount = field.config.options?.length || 0;
        const newOptionId = `opt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        const newOption: FormFieldOption = { 
          id: newOptionId, 
          value: `option${optionCount + 1}`, 
          label: `${translations['formCreator.config.addOptionButton'] || 'Opção'} ${optionCount + 1}`,
          labelKey: `formField.${fieldId}.option.${newOptionId}.label`
        };
        const options = field.config.options ? [...field.config.options, newOption] : [newOption];
        return { ...field, config: { ...field.config, options } };
      }
      return field;
    }));
  };
  
  const removeFieldOption = (fieldId: string, optionId: string) => {
    setFormStructure(prevStructure => prevStructure.map(field => {
      if (field.id === fieldId && field.config.options) {
        const updatedOptions = field.config.options.filter(opt => opt.id !== optionId);
        return { ...field, config: { ...field.config, options: updatedOptions } };
      }
      return field;
    }));
  };


  const handleSaveForm = async () => {
    if (!formName.trim()) {
      setError(translations['formCreator.error.formNameRequired'] || 'O nome do formulário não pode estar vazio.');
      return;
    }
    if (formStructure.length === 0) {
      setError(translations['formCreator.error.atLeastOneField'] || 'Adicione pelo menos um campo ao formulário.');
      return;
    }
    if (activeUserId === null) {
        setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar este formulário.");
        return;
    }
    setError(null);
    setIsLoading(true);
    try {
      if (editingFormFileId) {
        const formToUpdate = await getItemById<FormFile>(STORE_NAMES.FORMS, editingFormFileId);
        if (!formToUpdate || formToUpdate.userId !== activeUserId) {
            throw new Error(translations['formCreator.error.formNotFoundOrAccessDenied'] || "Formulário não encontrado ou acesso negado para atualização.");
        }
        const updatedFormFile: FormFile = {
          ...formToUpdate,
          name: formName.trim(),
          structure: formStructure,
          updatedAt: new Date().toISOString(),
        };
        await updateItem<FormFile>(STORE_NAMES.FORMS, updatedFormFile, activeUserId);
        if (setEditingFormFileId) setEditingFormFileId(null);
        onGoBack(translations['formCreator.success.formUpdated'] || "Formulário atualizado com sucesso!");
      } else {
        const newFormFile: Omit<FormFile, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
          name: formName.trim(),
          structure: formStructure,
        };
        await addItem<FormFile>(STORE_NAMES.FORMS, newFormFile, activeUserId);
        onGoBack(translations['formCreator.success.formCreated'] || "Formulário criado com sucesso!");
      }
      setFormName('');
      setFormStructure([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['formCreator.error.saveFailed'] || 'Falha ao salvar formulário:'} ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const attemptGoBack = () => {
    const currentFormState = {name: formName, structure: formStructure};
    const initialData = editingFormFileId ? initialFormStateForEdit : {name: '', structure: []};
    const hasChanges = JSON.stringify(currentFormState) !== JSON.stringify(initialData);

    if (hasChanges) {
        setShowCancelConfirmModal(true);
    } else {
        if(setEditingFormFileId) setEditingFormFileId(null);
        onGoBack();
    }
  };

  const renderFieldConfiguration = (field: FormField) => {
    const configInput = (prop: keyof FormField['config'], type: string = 'text', label?: string, additionalProps: Record<string, any> = {}) => (
      <div className="mb-2">
        <label htmlFor={`${prop}-${field.id}`} className={`block text-xs font-medium ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>{label || prop.charAt(0).toUpperCase() + prop.slice(1)}:</label>
        <input
          type={type}
          id={`${prop}-${field.id}`}
          value={field.config[prop] === undefined ? '' : String(field.config[prop])}
          onChange={(e) => updateFieldConfigProperty(field.id, prop, type === 'number' ? parseFloat(e.target.value) || undefined : e.target.value)}
          className={`${currentThemeStyles.searchInputClasses} !py-1 !text-sm !pl-3`}
          {...additionalProps}
        />
      </div>
    );
     const configCheckbox = (prop: keyof FormField['config'], labelText: string) => (
        <div className="mb-2">
            <label className={`flex items-center text-xs ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>
                <input
                type="checkbox"
                checked={!!field.config[prop]}
                onChange={(e) => updateFieldConfigProperty(field.id, prop, e.target.checked)}
                className="mr-2 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                {labelText}
            </label>
        </div>
    );


    return (
      <>
        <div className="mb-2">
          <label htmlFor={`label-${field.id}`} className={`block text-xs font-medium ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>{translations['formCreator.config.fieldLabel'] || 'Rótulo do Campo'}:</label>
          <input
            type="text"
            id={`label-${field.id}`}
            value={field.label}
            onChange={(e) => updateFieldLabel(field.id, e.target.value)}
            className={`${currentThemeStyles.searchInputClasses} !py-1 !text-sm !pl-3`}
          />
        </div>
        
        {['textInput', 'textarea', 'numberInput', 'currencyInput', 'maskedInput', 'passwordField', 'urlInput', 'emailInput', 'telInput', 'autocomplete', 'searchField'].includes(field.type) && configInput('placeholderKey', 'text', translations['formCreator.config.placeholderKey'] || 'Chave do Placeholder')}
        {configCheckbox('required', translations['formCreator.config.required'] || 'Obrigatório')}

        {field.type === 'textarea' && configInput('rows', 'number', translations['formCreator.config.rows'] || 'Linhas (Textarea)')}
        {field.type === 'textInput' && configInput('minLength', 'number', translations['formCreator.config.minLength'] || 'Comprimento Mínimo')}
        {field.type === 'textInput' && configInput('maxLength', 'number', translations['formCreator.config.maxLength'] || 'Comprimento Máximo')}
        {['numberInput', 'rangeSlider', 'rangeSliderAdvanced', 'knobDial'].includes(field.type) && configInput('min', 'number', translations['formCreator.config.min'] || 'Valor Mínimo')}
        {['numberInput', 'rangeSlider', 'rangeSliderAdvanced', 'knobDial'].includes(field.type) && configInput('max', 'number', translations['formCreator.config.max'] || 'Valor Máximo')}
        {['numberInput', 'rangeSlider', 'rangeSliderAdvanced', 'knobDial'].includes(field.type) && configInput('step', 'number', translations['formCreator.config.step'] || 'Passo (Step)')}
        {['rangeSlider', 'numberInput', 'colorPicker', 'knobDial'].includes(field.type) && configInput('defaultValue', field.type === 'colorPicker' ? 'color' : 'text', translations['formCreator.config.defaultValue'] || 'Valor Padrão')}


        {field.type === 'currencyInput' && configInput('currencySymbol', 'text', translations['formCreator.config.currencySymbol'] || 'Símbolo da Moeda')}
        {field.type === 'maskedInput' && configInput('mask', 'text', translations['formCreator.config.mask'] || 'Máscara (ex: (99) 99999-9999)')}
        
        {['radio', 'checkbox', 'dropdown', 'multiSelect', 'autocomplete'].includes(field.type) && (
          <>
            <h4 className={`text-xs font-medium mt-3 mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>{translations['formCreator.config.optionsTitle'] || 'Opções'}:</h4>
            {field.config.options?.map((opt, index) => (
              <div key={opt.id || index} className={`flex items-center space-x-1 mb-1 p-1 rounded ${currentThemeStyles.bodyBg === 'bg-black' || currentThemeStyles.bodyBg.includes('dark') ? 'bg-white/5' : 'bg-black/5'}`}>
                <input type="text" value={opt.label} onChange={(e) => updateFieldOption(field.id, opt.id!, 'label', e.target.value)} placeholder={translations['formCreator.config.optionLabelPlaceholder'] || "Rótulo"} className={`${currentThemeStyles.searchInputClasses} !py-0.5 !text-xs !px-1.5 flex-grow mr-1`}/>
                <input type="text" value={opt.value} onChange={(e) => updateFieldOption(field.id, opt.id!, 'value', e.target.value)} placeholder={translations['formCreator.config.optionValuePlaceholder'] || "Valor"} className={`${currentThemeStyles.searchInputClasses} !py-0.5 !text-xs !px-1.5 flex-grow`}/>
                <button onClick={() => removeFieldOption(field.id, opt.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-0.5 !text-xs !bg-red-500 hover:!bg-red-600 !text-white`}><MaterialDeleteIcon className="w-3 h-3"/></button>
              </div>
            ))}
            <button onClick={() => addFieldOption(field.id)} className={`${currentThemeStyles.secondaryButtonClasses} !py-0.5 !text-xs w-full mt-1`}><MaterialAddIcon className="w-3 h-3 mr-1"/>{translations['formCreator.config.addOptionButton'] || 'Adicionar Opção'}</button>
            {['dropdown', 'multiSelect', 'fileUpload', 'imageUpload', 'videoUpload', 'audioUpload', 'dragDropUpload'].includes(field.type) && configCheckbox('multiple', translations['formCreator.config.allowMultiple'] || 'Permitir Múltiplos')}
            {field.type === 'autocomplete' && configCheckbox('allowCustomValue', translations['formCreator.config.allowCustomValue'] || 'Permitir Valor Personalizado')}
          </>
        )}

        {['fileUpload', 'imageUpload', 'videoUpload', 'audioUpload', 'dragDropUpload'].includes(field.type) && configInput('fileTypes', 'text', translations['formCreator.config.fileTypes'] || 'Tipos de Arquivo (ex: image/*,.pdf)')}
        {field.type === 'switchToggle' && configCheckbox('defaultChecked', translations['formCreator.config.defaultChecked'] || 'Ligado por Padrão')}
        {field.type === 'rating' && configInput('numberOfStars', 'number', translations['formCreator.config.numStars'] || 'Número de Ítens (estrelas, etc.)')}
        {field.type === 'rating' && configInput('iconType', 'text', translations['formCreator.config.iconType'] || 'Tipo de Ícone (star, heart)')}
        
        {field.type === 'sectionTitle' && configInput('textKey', 'text', translations['formCreator.config.sectionTitleTextKey'] || 'Chave do Texto do Título')}
        {field.type === 'sectionTitle' && configInput('level', 'number', translations['formCreator.config.sectionTitleLevel'] || 'Nível (1-6)', {min:1, max:6})}
        {field.type === 'helperText' && configInput('textKey', 'text', translations['formCreator.config.helperTextKey'] || 'Chave do Texto de Ajuda')}
        {field.type === 'helperText' && configCheckbox('displayAsTooltip', translations['formCreator.config.displayAsTooltip'] || 'Mostrar como Tooltip')}
        {field.type === 'consentCheckbox' && configInput('textKey', 'text', translations['formCreator.config.consentTextKey'] || 'Chave do Texto de Consentimento')}

        {field.type === 'magicalTooltip' && configInput('buttonTextKey', 'text', translations['formCreator.config.buttonTextKeyLabel'] || 'Chave do Texto do Botão')}
        {field.type === 'magicalTooltip' && configInput('tooltipMessageKey', 'text', translations['formCreator.config.tooltipMessageKeyLabel'] || 'Chave da Mensagem do Tooltip')}


        {['rangeSliderAdvanced', 'mapLocationPicker', 'stepper', 'accordionSection', 'conditionalFields', 'repeaterField', 'voiceInput', 'cameraCapture', 'videoCapture', 'audioRecorder', 'qrBarcodeScanner', 'handwritingInput', 'commandPalette', 'joystickInput', 'captcha', 'tabsLayout', 'gridLayout', 'validationMessages'].includes(field.type) && (
            <p className="text-xs italic mt-2 opacity-70">{translations['formCreator.config.advancedSettingsPlaceholder'] || 'Configurações avançadas para este campo estarão disponíveis em breve.'}</p>
        )}
      </>
    );
  };


  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{editingFormFileId ? (translations['formCreator.editTitle'] || "Editar Formulário") : (translations['formCreator.title'] || "Criador de Formulários")}</h2>
        <button
          onClick={attemptGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.cancel'] || "Cancelar"}
          title={translations['general.cancel'] || "Cancelar"}
        >
          {translations['general.cancel'] || "Cancelar"}
        </button>
      </div>

      <div className={`p-4 sm:p-5 flex flex-col md:flex-row gap-4 min-h-[calc(100vh-120px)] ${currentThemeStyles.text}`}>
         <div 
            className={`md:w-1/3 flex flex-col overflow-y-auto pr-2 custom-scrollbar pb-4 ${!activeUserId ? 'opacity-50 pointer-events-none' : ''}`}
            style={!activeUserId ? { filter: 'grayscale(50%)', opacity: 0.5, pointerEvents: 'none' } : {}}
          >
          <div className="mb-3"> {/* Added mb-3 for spacing */}
            <label htmlFor="formName" className="block text-sm font-medium mb-1">{translations['formCreator.formNameLabel'] || "Nome do Formulário:"}</label>
            <input
              type="text"
              id="formName"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder={translations['formCreator.formNamePlaceholder'] || "Ex: Cadastro de Personagem"}
              className={`${currentThemeStyles.searchInputClasses} !py-2 !pl-3`}
              required
              disabled={!activeUserId}
            />
          </div>

          <div className="flex justify-between items-center pt-2 mb-2"> {/* Toggle Header */}
            <h3 className="text-sm font-semibold">
              {translations['formCreator.addFieldsPrompt'] || "Adicionar Campos:"}
            </h3>
            <button
              onClick={() => setIsFieldsPanelExpanded(!isFieldsPanelExpanded)}
              className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !text-xs`}
              aria-expanded={isFieldsPanelExpanded}
              aria-controls="form-creator-fields-panel-content"
              title={translations[isFieldsPanelExpanded ? 'formCreator.collapseFields' : 'formCreator.expandFields'] || (isFieldsPanelExpanded ? 'Recolher campos' : 'Expandir campos')}
              disabled={!activeUserId}
            >
              {isFieldsPanelExpanded ? <MaterialExpandLessIcon className="w-4 h-4" /> : <MaterialExpandMoreIcon className="w-4 h-4" />}
            </button>
          </div>
          
          {/* Collapsible Fields Panel Content */}
          <div 
            id="form-creator-fields-panel-content" 
            className={`${isFieldsPanelExpanded ? 'space-y-3' : 'hidden'}`}
          >
            {formFieldCategories.map(category => (
              <div key={category.nameKey} className="mb-2">
                <h4 className={`text-xs font-medium flex items-center mb-1 ${currentThemeStyles.dashboardSectionHeaderTextClasses} opacity-80`}>
                  <category.categoryIcon className="w-4 h-4 mr-1.5" /> {translations[category.nameKey] || category.name}
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {category.fields.map(fieldMeta => (
                    <button
                      key={fieldMeta.type}
                      onClick={() => addField(fieldMeta.type, fieldMeta.defaultConfig)}
                      className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs h-full flex flex-col items-center justify-center text-center min-h-[60px]`}
                      title={
                          !activeUserId 
                          ? (translations['formCreator.selectProfileToAddFields'] || "Selecione um perfil de usuário para adicionar campos.") 
                          : (translations[fieldMeta.descriptionKey] || fieldMeta.descriptionKey)
                        }
                      disabled={!activeUserId}
                    >
                      <fieldMeta.fieldIcon className="w-5 h-5 mb-0.5" />
                      <span className="leading-tight">{translations[fieldMeta.labelKey] || formatFieldTypeLabel(fieldMeta.type)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="md:w-2/3 flex flex-col overflow-hidden">
          <h3 className="text-base font-semibold mb-2">{translations['formCreator.formStructureTitle'] || "Estrutura do Formulário:"}</h3>
          {error && (
            <p 
                className={`text-sm mb-2 p-2 rounded-md border
                            ${currentThemeStyles.text.includes('red-700') || currentThemeStyles.text.includes('red-600') ? 
                                '' : 'text-red-700 dark:text-red-200'} 
                            bg-red-100 dark:bg-red-900/60 
                            border-red-400 dark:border-red-600`}
                role="alert"
            >
                {error}
            </p>
          )}
            {!activeUserId && !isLoading && (
                 <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200 flex-grow justify-center`} role="alert">
                    <MaterialInfoIcon className="w-8 h-8 mb-3" />
                    <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para criar formulários."}</p>
                </div>
            )}
            {activeUserId && (
                <>
                <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar border rounded-md p-3 space-y-3 min-h-[300px]" style={{borderColor: currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'black' : currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[1] || 'gray-500'}}>
                    {isLoading && editingFormFileId && (
                        <p className="text-sm opacity-70 text-center py-40">{translations['formCreator.loadingForm'] || "Carregando formulário para edição..."}</p>
                    )}
                    {!isLoading && formStructure.length === 0 && (
                        <p className="text-sm opacity-70 text-center py-40">{translations['formCreator.emptyFormPlaceholder'] || "Clique nos campos à esquerda para começar a montar seu formulário."}</p>
                    )}
                    {!isLoading && formStructure.map((field, index) => (
                    <div key={field.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-2.5 !shadow-md`}>
                        <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center">
                            <MaterialDragHandleIcon className="w-4 h-4 mr-1.5 opacity-50 cursor-grab" />
                            <span className="text-xs font-semibold">{field.label || `${translations['formCreator.fieldLabel.default'] || 'Campo'} ${index + 1}`} ({translations[`formCreator.field.${field.type}.label`] || formatFieldTypeLabel(field.type)})</span>
                        </div>
                        <div>
                            <button
                            onClick={() => setActiveFieldConfig(activeFieldConfig === field.id ? null : field.id)}
                            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !text-xs mr-1`}
                            aria-label={translations['formCreator.config.configureField'] || "Configurar campo"}
                            >
                            {activeFieldConfig === field.id ? (translations['formCreator.config.closeConfigButton'] || 'Fechar Conf.') : (translations['formCreator.config.configureButton'] || 'Configurar')}
                            </button>
                            <button
                            onClick={() => removeField(field.id)}
                            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !text-xs !bg-red-500 hover:!bg-red-600 !text-white`}
                            aria-label={translations['formCreator.config.removeFieldButton'] || "Remover campo"}
                            >
                            <MaterialDeleteIcon className="w-3 h-3" />
                            </button>
                        </div>
                        </div>
                        {activeFieldConfig === field.id && (
                        <div className={`p-2 rounded-md mt-1 ${currentThemeStyles.bodyBg === 'bg-black' || currentThemeStyles.bodyBg.includes('dark') || currentThemeStyles.bodyBg.startsWith('#0') || currentThemeStyles.bodyBg.startsWith('#1') || currentThemeStyles.bodyBg.startsWith('#2') ? 'bg-white/5' : 'bg-black/5'}`}>
                            {renderFieldConfiguration(field)}
                        </div>
                        )}
                    </div>
                    ))}
                </div>
                <button
                    onClick={handleSaveForm}
                    className={`${currentThemeStyles.primaryButtonClasses} w-full mt-3 py-2`}
                    disabled={isLoading || !activeUserId}
                >
                    {isLoading ? (translations['formCreator.savingButton'] || 'Salvando...') : (editingFormFileId ? (translations['formCreator.updateButton'] || 'Atualizar Formulário') : (translations['formCreator.saveButton'] || 'Salvar Formulário'))}
                </button>
                </>
            )}
        </div>
      </div>
      <ConfirmationModal
            isOpen={showCancelConfirmModal}
            title={translations['confirmationModal.unsavedChanges.title'] || "Alterações Não Salvas"}
            message={translations['confirmationModal.unsavedChanges.message'] || "Você tem alterações não salvas. Deseja descartá-las e voltar?"}
            confirmButtonText={translations['confirmationModal.unsavedChanges.confirm'] || "Descartar e Voltar"}
            cancelButtonText={translations['confirmationModal.unsavedChanges.cancel'] || "Continuar Editando"}
            onConfirm={() => { 
                setShowCancelConfirmModal(false); 
                if(setEditingFormFileId) setEditingFormFileId(null); 
                onGoBack(); 
            }}
            onCancel={() => setShowCancelConfirmModal(false)}
            themeStyles={currentThemeStyles}
            translations={translations}
            isDestructiveAction={true}
            titleIcon="warning"
        />
    </div>
  );
};

export default FormCreator;