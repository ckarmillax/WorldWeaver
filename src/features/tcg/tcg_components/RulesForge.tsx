
import React, { useState, useEffect, useCallback } from 'react';
import { GameRules } from '@/features/tcg/tcg_types';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import Input from '@/features/tcg/tcg_components/tcg_common/Input';
import TextArea from '@/features/tcg/tcg_components/tcg_common/TextArea';
import { ThemeModeStyles } from '@/themes/defaultTheme'; // Adjusted path

interface RulesForgeProps {
  initialRules: GameRules; // The ruleset being edited, or a blank one
  onSaveRules: (rules: GameRules) => void;
  onOpenGallery: () => void;
  currentThemeStyles: ThemeModeStyles;
}

const RulesForge: React.FC<RulesForgeProps> = ({ initialRules, onSaveRules, onOpenGallery, currentThemeStyles }) => {
  const [currentRules, setCurrentRules] = useState<GameRules>(initialRules);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrentRules(initialRules);
  }, [initialRules]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if(error) setError(null);
    if (name === "startingLife" || name === "startingHandSize" || name === "maxDeckSize" || name === "minDeckSize") {
      setCurrentRules(prev => ({ ...prev, [name]: parseInt(value, 10) || 0 }));
    } else {
      setCurrentRules(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleListChange = (field: 'turnPhases' | 'winConditions', index: number, value: string) => {
    const newList = [...currentRules[field]];
    newList[index] = value;
    setCurrentRules(prev => ({ ...prev, [field]: newList }));
  };

  const addListItem = (field: 'turnPhases' | 'winConditions') => {
    setCurrentRules(prev => ({ ...prev, [field]: [...prev[field], ""] }));
  };
  
  const removeListItem = (field: 'turnPhases' | 'winConditions', index: number) => {
    setCurrentRules(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const handleSave = () => {
    if (!currentRules.name.trim()) {
      setError("O nome do conjunto de regras é obrigatório.");
      return;
    }
    setError(null);
    onSaveRules(currentRules);
  };

  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} p-6 rounded-lg shadow-xl space-y-6 max-w-3xl mx-auto overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar`;
  const headingClasses = `text-2xl font-semibold mb-6 ${currentThemeStyles.welcomeGradientClasses}`;
  const subHeadingClasses = `text-lg font-medium mb-2 ${currentThemeStyles.text}`;


  return (
    <div className={sectionClasses}>
      <div className="flex justify-between items-center">
        <h2 className={headingClasses}>Forje as Regras do Seu Jogo</h2>
        <Button themeStyles={currentThemeStyles} onClick={onOpenGallery} variant="secondary">Carregar Regras</Button>
      </div>
      {error && <p className="text-red-700 dark:text-red-300 text-sm mb-3 p-2 bg-red-100 dark:bg-red-900/60 border border-red-300 dark:border-red-600 rounded-md font-medium">{error}</p>}

      <Input 
        themeStyles={currentThemeStyles} 
        label="Nome do Conjunto de Regras" 
        name="name" 
        value={currentRules.name} 
        onChange={handleInputChange} 
        placeholder="Ex: Regras Padrão, Modo Torneio"
        maxLength={50}
        />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input themeStyles={currentThemeStyles} label="Vida Inicial" name="startingLife" type="number" value={String(currentRules.startingLife)} onChange={handleInputChange} />
        <Input themeStyles={currentThemeStyles} label="Mão Inicial" name="startingHandSize" type="number" value={String(currentRules.startingHandSize)} onChange={handleInputChange} />
        <Input themeStyles={currentThemeStyles} label="Tamanho Mín. Deck" name="minDeckSize" type="number" value={String(currentRules.minDeckSize)} onChange={handleInputChange} />
        <Input themeStyles={currentThemeStyles} label="Tamanho Máx. Deck" name="maxDeckSize" type="number" value={String(currentRules.maxDeckSize)} onChange={handleInputChange} />
      </div>

      <div>
        <h3 className={subHeadingClasses}>Fases do Turno</h3>
        {currentRules.turnPhases.map((phase, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <Input themeStyles={currentThemeStyles} containerClassName="flex-grow mb-0" value={phase} onChange={(e) => handleListChange('turnPhases', index, e.target.value)} placeholder={`Fase ${index + 1}`} maxLength={30} />
            <Button themeStyles={currentThemeStyles} onClick={() => removeListItem('turnPhases', index)} variant="danger" size="sm">Remover</Button>
          </div>
        ))}
        <Button themeStyles={currentThemeStyles} onClick={() => addListItem('turnPhases')} variant="secondary" size="sm">Adicionar Fase</Button>
      </div>

      <div>
        <h3 className={subHeadingClasses}>Condições de Vitória</h3>
        {currentRules.winConditions.map((condition, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <Input themeStyles={currentThemeStyles} containerClassName="flex-grow mb-0" value={condition} onChange={(e) => handleListChange('winConditions', index, e.target.value)} placeholder={`Condição ${index + 1}`} maxLength={40} />
            <Button themeStyles={currentThemeStyles} onClick={() => removeListItem('winConditions', index)} variant="danger" size="sm">Remover</Button>
          </div>
        ))}
        <Button themeStyles={currentThemeStyles} onClick={() => addListItem('winConditions')} variant="secondary" size="sm">Adicionar Condição</Button>
      </div>
      
      <TextArea themeStyles={currentThemeStyles} label="Regras Personalizadas / Notas" name="customRules" value={currentRules.customRules} onChange={handleInputChange} rows={5} placeholder="Detalhe quaisquer mecânicas únicas ou regras específicas para o seu jogo." maxLength={250} className="whitespace-pre-wrap break-words" />

      <Button themeStyles={currentThemeStyles} onClick={handleSave} className="w-full text-lg py-3">Salvar Regras do Jogo</Button>
    </div>
  );
};

export default RulesForge;
