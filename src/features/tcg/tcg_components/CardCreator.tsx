
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardGameSystem, CardTypeYGO, CardTypeMTG, CardTypeCustom, CardTypeWildfrost, CardRarity, CardType, FoilType } from '@/features/tcg/tcg_types';
import CardPreview from '@/features/tcg/tcg_components/CardPreview';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import Input from '@/features/tcg/tcg_components/tcg_common/Input';
import TextArea from '@/features/tcg/tcg_components/tcg_common/TextArea';
import Select from '@/features/tcg/tcg_components/tcg_common/Select';
import ColorPicker from '@/features/tcg/tcg_components/tcg_common/ColorPicker';
import { GAME_SYSTEMS, YGO_CARD_TYPES, MTG_CARD_TYPES, CUSTOM_CARD_TYPES, WILDFROST_CARD_TYPES, CARD_RARITIES, YGO_ATTRIBUTES, YGO_MONSTER_TYPES_SAMPLE, MTG_COLORS, WILDFROST_TRIBES_SAMPLE } from '@/features/tcg/tcg_constants';
import { PlusCircleIcon } from '@/features/tcg/tcg_components/icons/HeroIcons';
import { getContrastingTextColor } from '@/features/tcg/tcg_utils/colorUtils';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { Translations } from '@/core/types';


interface CardCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  initialCardData: Partial<Card>;
  onFormChange: (updatedCardData: Partial<Card>) => void;
  onFormSave: (cardToSave: Card) => void;
  onFormClear: () => void;
  editingCardId: string | null;
  showColorPickerBg: boolean;
  setShowColorPickerBg: (show: boolean) => void;
  showColorPickerText: boolean;
  setShowColorPickerText: (show: boolean) => void;
}

const foilTypeOptions: { value: FoilType; label: string }[] = [
    { value: 'none', label: 'Nenhum' },
    { value: 'prismMetallic', label: 'Prismático' },
    { value: 'spotUv', label: 'Localizado' },
    { value: 'rainbow', label: 'Arco-Íris' },
    { value: 'patternedHexagons', label: 'Hexágonos' },
    { value: 'patternedStars', label: 'Estrelas' },
    { value: 'patternedWaves', label: 'Ondas' },
    { value: 'patternedFractals', label: 'Fractais' },
];

const CardCreator: React.FC<CardCreatorProps> = ({ 
  currentThemeStyles,
  translations,
  initialCardData,
  onFormChange,
  onFormSave,
  onFormClear,
  editingCardId,
  showColorPickerBg,
  setShowColorPickerBg,
  showColorPickerText,
  setShowColorPickerText,
}) => {
  const [showClearConfirmModal, setShowClearConfirmModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let processedValue: string | number | string[] | boolean | undefined | FoilType = value;
  
    if (type === 'number') {
      processedValue = value === '' ? undefined : parseInt(value, 10);
      if (value !== '' && isNaN(processedValue as number)) processedValue = undefined; 
    } else if (type === 'checkbox') {
      processedValue = (e.target as HTMLInputElement).checked;
    } else if (name === 'foilType') {
        processedValue = value as FoilType;
    }
    
    if (error) setError(null);

    const newCardData = { ...initialCardData, [name]: processedValue };
    onFormChange(newCardData);

    if (name === 'customBgColor') {
      const newBgColor = value;
      if (!initialCardData.customTextColor || initialCardData.customTextColor === '#FFFFFF' || initialCardData.customTextColor === '#000000') {
        onFormChange({ ...newCardData, customTextColor: getContrastingTextColor(newBgColor) });
      }
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onFormChange({ ...initialCardData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleSaveCardLocal = () => {
    if (!initialCardData.name || !initialCardData.cardType) {
      setError(translations['cardCreator.error.nameAndTypeRequired'] || "Nome da Carta e Tipo de Carta são obrigatórios.");
      return;
    }
    setError(null);

    const cardToSave: Card = {
      id: editingCardId || `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: initialCardData.name!,
      gameSystem: initialCardData.gameSystem || CardGameSystem.DICE_AND_FOLD,
      cardType: initialCardData.cardType!,
      cost: initialCardData.cost || '',
      effectText: initialCardData.effectText || '',
      rarity: initialCardData.rarity || CardRarity.COMMON,
      attack: initialCardData.attack,
      defense: initialCardData.defense,
      levelStar: initialCardData.levelStar,
      rank: initialCardData.rank,
      flavorText: initialCardData.flavorText,
      imageUrl: initialCardData.imageUrl,
      customBgColor: initialCardData.customBgColor,
      customTextColor: initialCardData.customTextColor,
      foilType: initialCardData.foilType || 'none',
      attribute: initialCardData.attribute,
      monsterType: initialCardData.monsterType,
      colorIdentity: initialCardData.colorIdentity,
      cardSuperType: initialCardData.cardSuperType,
      counter: initialCardData.counter,
      tribe: initialCardData.tribe,
    };
    onFormSave(cardToSave);
  };

  const handleConfirmClear = () => {
    onFormClear();
    setShowClearConfirmModal(false);
  }
  
  const getCardTypesForSystem = useCallback((system?: CardGameSystem): string[] => {
    if (!system) return CUSTOM_CARD_TYPES; 
    switch (system) {
      case CardGameSystem.YUGIOH: return YGO_CARD_TYPES;
      case CardGameSystem.MTG: return MTG_CARD_TYPES;
      case CardGameSystem.WILDFROST: return WILDFROST_CARD_TYPES;
      case CardGameSystem.DICE_AND_FOLD:
      case CardGameSystem.CUSTOM_SYSTEM:
        return CUSTOM_CARD_TYPES;
      default: 
        const _exhaustiveCheck: never = system; 
        return [];
    }
  }, []);
  
  useEffect(() => {
    const validTypes = getCardTypesForSystem(initialCardData.gameSystem);
    if (initialCardData.cardType && !validTypes.includes(initialCardData.cardType as string)) {
      onFormChange({ ...initialCardData, cardType: validTypes[0] || '' });
    } else if (!initialCardData.cardType && validTypes.length > 0) {
      onFormChange({ ...initialCardData, cardType: validTypes[0] });
    }
  }, [initialCardData.gameSystem, initialCardData.cardType, getCardTypesForSystem, onFormChange, initialCardData]);

  const showRankInput = (initialCardData.gameSystem === CardGameSystem.YUGIOH && initialCardData.cardType === CardTypeYGO.XYZ_MONSTER) || 
                        initialCardData.gameSystem === CardGameSystem.CUSTOM_SYSTEM || 
                        initialCardData.gameSystem === CardGameSystem.DICE_AND_FOLD;
  
  const rankLabel = initialCardData.gameSystem === CardGameSystem.YUGIOH ? "Classe (Rank)" : "Classe/Patamar";
  
  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} p-4 rounded-lg shadow-xl space-y-3 custom-scrollbar`;
  const headingClasses = `text-xl font-semibold mb-3 ${currentThemeStyles.welcomeGradientClasses}`;


  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className={sectionClasses}>
        <h2 className={headingClasses}>{editingCardId ? 'Editar Carta' : 'Criar Nova Carta'}</h2>
        {error && <p className="text-red-700 dark:text-red-300 text-sm mb-3 p-2 bg-red-100 dark:bg-red-900/60 border border-red-300 dark:border-red-600 rounded-md font-medium">{error}</p>}
        
        <Input themeStyles={currentThemeStyles} name="name" label="Nome da Carta" value={initialCardData.name || ''} onChange={handleInputChange} placeholder="Ex: Dragão Branco de Olhos Azuis" maxLength={32} />
        <Select 
          themeStyles={currentThemeStyles}
          name="gameSystem" 
          label="Sistema de Jogo" 
          value={initialCardData.gameSystem || ''} 
          onChange={handleInputChange} 
          options={GAME_SYSTEMS.map(s => ({value: s, label: s}))}
        />
        <Select 
          themeStyles={currentThemeStyles}
          name="cardType" 
          label="Tipo de Carta" 
          value={initialCardData.cardType || ''} 
          onChange={handleInputChange} 
          options={getCardTypesForSystem(initialCardData.gameSystem).map(ct => ({value: ct, label: ct}))}
          disabled={!initialCardData.gameSystem}
        />
        <Input themeStyles={currentThemeStyles} name="cost" label="Custo / Requisitos" value={initialCardData.cost || ''} onChange={handleInputChange} placeholder="Ex: 2RR, Nível 4, 3 Coroas" maxLength={20} />

        { (initialCardData.gameSystem === CardGameSystem.YUGIOH || initialCardData.gameSystem === CardGameSystem.MTG || initialCardData.gameSystem === CardGameSystem.WILDFROST || initialCardData.gameSystem === CardGameSystem.DICE_AND_FOLD || initialCardData.gameSystem === CardGameSystem.CUSTOM_SYSTEM) && (
            <div className="grid grid-cols-2 gap-2">
                <Input themeStyles={currentThemeStyles} name="attack" label={initialCardData.gameSystem === CardGameSystem.YUGIOH ? "ATK" : (initialCardData.gameSystem === CardGameSystem.DICE_AND_FOLD || initialCardData.gameSystem === CardGameSystem.CUSTOM_SYSTEM ? "Poder/Ataque" : "Ataque/Poder")} type="number" value={initialCardData.attack ?? ''} onChange={handleInputChange} placeholder="Ex: 3000" />
                <Input themeStyles={currentThemeStyles} name="defense" label={initialCardData.gameSystem === CardGameSystem.YUGIOH ? "DEF" : (initialCardData.gameSystem === CardGameSystem.DICE_AND_FOLD || initialCardData.gameSystem === CardGameSystem.CUSTOM_SYSTEM ? "Vida/Defesa" : "Defesa/Vida")} type="number" value={initialCardData.defense ?? ''} onChange={handleInputChange} placeholder="Ex: 2500" />
            </div>
        )}

        {initialCardData.gameSystem === CardGameSystem.YUGIOH && (initialCardData.cardType?.includes('Monster') || initialCardData.cardType?.includes('Monstro')) && initialCardData.cardType !== CardTypeYGO.XYZ_MONSTER && (
          <Input themeStyles={currentThemeStyles} name="levelStar" label="Nível/Estrelas" type="number" value={initialCardData.levelStar === undefined ? '' : String(initialCardData.levelStar)} onChange={handleInputChange} min="0" max="12" />
        )}
        
        {showRankInput && (
           <Input themeStyles={currentThemeStyles} name="rank" label={rankLabel} type="number" value={initialCardData.rank === undefined ? '' : String(initialCardData.rank)} onChange={handleInputChange} min="0" max="12" />
        )}

        {initialCardData.gameSystem === CardGameSystem.YUGIOH && (initialCardData.cardType?.includes('Monster') || initialCardData.cardType?.includes('Monstro')) && (
          <>
            <Select themeStyles={currentThemeStyles} name="attribute" label="Atributo" value={initialCardData.attribute || ''} onChange={handleInputChange} options={YGO_ATTRIBUTES.map(a => ({value: a, label: a}))} placeholder="-- Selecione Atributo --"/>
            <Input themeStyles={currentThemeStyles} name="monsterType" label="Tipo de Monstro" value={initialCardData.monsterType || ''} onChange={handleInputChange} placeholder="Ex: Dragão, Mago" list="ygoMonsterTypes"/>
            <datalist id="ygoMonsterTypes">
                {YGO_MONSTER_TYPES_SAMPLE.map(type => <option key={type} value={type} />)}
            </datalist>
          </>
        )}
        
        {initialCardData.gameSystem === CardGameSystem.MTG && (
            <>
                <Input themeStyles={currentThemeStyles} name="cardSuperType" label="Supertipo" value={initialCardData.cardSuperType || ''} onChange={handleInputChange} placeholder="Ex: Básico, Lendário" />
            </>
        )}

        {initialCardData.gameSystem === CardGameSystem.WILDFROST && (
          <>
            <Input themeStyles={currentThemeStyles} name="counter" label="Contador" type="number" value={initialCardData.counter === undefined ? '' : String(initialCardData.counter)} onChange={handleInputChange} placeholder="Ex: 3 (turnos)" />
            <Input themeStyles={currentThemeStyles} name="tribe" label="Tribo" value={initialCardData.tribe || ''} onChange={handleInputChange} placeholder="Ex: Neve, Cogumelo" list="wildfrostTribes" />
            <datalist id="wildfrostTribes">
                {WILDFROST_TRIBES_SAMPLE.map(type => <option key={type} value={type} />)}
            </datalist>
          </>
        )}

        <TextArea themeStyles={currentThemeStyles} name="effectText" label="Texto do Efeito" value={initialCardData.effectText || ''} onChange={handleInputChange} rows={3} placeholder="Descreva as habilidades da carta." maxLength={300} />
        <TextArea themeStyles={currentThemeStyles} name="flavorText" label="Texto de Ambientação (Opcional)" value={initialCardData.flavorText || ''} onChange={handleInputChange} rows={2} placeholder="Um toque de história ou citação." maxLength={90} />
        <Select themeStyles={currentThemeStyles} name="rarity" label="Raridade" value={initialCardData.rarity || CardRarity.COMMON} onChange={handleInputChange} options={CARD_RARITIES.map(r => ({value: r, label: r}))} />

        <Select 
          themeStyles={currentThemeStyles} 
          name="foilType" 
          label="Tipo de Efeito Foil" 
          value={initialCardData.foilType || 'none'} 
          onChange={handleInputChange} 
          options={foilTypeOptions} 
        />
        
        <div className="space-y-2 mt-2">
            <Button themeStyles={currentThemeStyles} variant='ghost' onClick={() => setShowColorPickerBg(!showColorPickerBg)} className="w-full text-left justify-start">
                {showColorPickerBg ? 'Esconder Cor de Fundo' : 'Personalizar Cor de Fundo'}
            </Button>
            {showColorPickerBg && (
                <ColorPicker
                themeStyles={currentThemeStyles}
                value={initialCardData.customBgColor || '#888888'}
                onChange={color => {
                    const newCardData = {...initialCardData, customBgColor: color};
                    if (!initialCardData.customTextColor || initialCardData.customTextColor === '#FFFFFF' || initialCardData.customTextColor === '#000000') { 
                        onFormChange({ ...newCardData, customTextColor: getContrastingTextColor(color) });
                    } else {
                        onFormChange(newCardData);
                    }
                }}
                />
            )}
            <Button themeStyles={currentThemeStyles} variant='ghost' onClick={() => setShowColorPickerText(!showColorPickerText)} className="w-full text-left justify-start">
                {showColorPickerText ? 'Esconder Cor do Texto' : 'Personalizar Cor do Texto'}
            </Button>
            {showColorPickerText && (
                <ColorPicker
                themeStyles={currentThemeStyles}
                value={initialCardData.customTextColor || getContrastingTextColor(initialCardData.customBgColor || '#888888')}
                onChange={color => onFormChange({...initialCardData, customTextColor: color})}
                />
            )}
             {(initialCardData.customBgColor || initialCardData.customTextColor) && (
                <Button themeStyles={currentThemeStyles} variant="danger" size="sm" onClick={() => {
                    onFormChange({...initialCardData, customBgColor: undefined, customTextColor: undefined});
                    setShowColorPickerBg(false);
                    setShowColorPickerText(false);
                }}>
                    Resetar Cores
                </Button>
            )}
        </div>


        <div className="flex space-x-2 mt-4">
          <Button themeStyles={currentThemeStyles} onClick={handleSaveCardLocal} className="flex-1" leftIcon={<PlusCircleIcon className="w-5 h-5"/>}>
            {editingCardId ? 'Atualizar Carta' : 'Salvar Carta'}
          </Button>
          <Button themeStyles={currentThemeStyles} onClick={() => setShowClearConfirmModal(true)} variant="secondary" className="flex-1">Limpar</Button>
        </div>
      </div>

      <div className="md:col-span-2 flex flex-col items-center justify-start pt-6 md:pt-12 lg:pt-24 space-y-6 md:space-y-12 lg:space-y-24 custom-scrollbar p-2">
        <div className="sticky top-4 md:top-6 z-10">
            <CardPreview card={initialCardData} onImageUpload={handleImageUpload} currentThemeStyles={currentThemeStyles} />
        </div>
      </div>
    </div>
    <ConfirmationModal
        isOpen={showClearConfirmModal}
        title={translations['cardCreator.clearConfirm.title'] || "Limpar Campos?"}
        message={translations['cardCreator.clearConfirm.message'] || "Você tem certeza que deseja limpar todos os campos? Se você não salvou a carta atual, suas alterações serão perdidas."}
        confirmButtonText={translations['cardCreator.clearConfirm.confirmButton'] || "Limpar Mesmo Assim"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearConfirmModal(false)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default CardCreator;
