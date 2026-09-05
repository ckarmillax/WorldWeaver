/**
 * ColangSubMenu - Tela principal do módulo de conlangs
 */
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations } from '../../types';
import { MaterialTranslateIcon, MaterialAutoStoriesIcon, MaterialPsychologyIcon } from '../../components/shared/MaterialIcons';
import { WindowControls } from '../../components/shared/CommonControls';
import { LanguagePanel } from './LanguagePanel';
import { LanguageCreator } from './LanguageCreator';
import { WordGenerator } from './wg/WordGenerator';
import { WordEvolver } from './we/WordEvolver';
import { LexiconBrowser } from './lex/LexiconBrowser';
import { Language } from '../types';
import { useConlangDB } from '../hooks/useConlangDB';

type ColangTab = 'wordGenerator' | 'wordEvolver' | 'lexicon';

interface ColangSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
  worldId?: number | null;
}

export const ColangSubMenu: React.FC<ColangSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  worldId = null
}) => {
  const { data: languages, isLoading, add: addLanguage } = useConlangDB<any>('conlang_languages' as any, activeUserId);
  const [activeLanguageId, setActiveLanguageId] = useState<string | null>(null);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ColangTab>('wordGenerator');
  const [editingLanguage, setEditingLanguage] = useState<Language | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeLanguage = useMemo(() => {
    if (!activeLanguageId) return null;
    return languages.find(l => l.id === activeLanguageId) || null;
  }, [languages, activeLanguageId]);

  const handleCreateLanguage = () => {
    setEditingLanguage(null);
    setIsCreatorOpen(true);
  };

  const handleEditLanguage = (lang: Language) => {
    setEditingLanguage(lang);
    setIsCreatorOpen(true);
  };

  const handleSaveLanguage = async (lang: Partial<Language>) => {
    try {
      if (editingLanguage) {
        await addLanguage({ ...lang, id: editingLanguage.id } as any);
      } else {
        const newId = await addLanguage({
          name: lang.name, displayName: lang.displayName || lang.name, description: lang.description,
          worldId, direction: lang.direction, scriptType: lang.scriptType,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId: activeUserId,
        } as any);
        setActiveLanguageId(typeof newId === 'number' ? String(newId) : newId);
      }
      setSuccessMessage(editingLanguage ? 'Idioma atualizado!' : 'Idioma criado!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao salvar');
    }
    setIsCreatorOpen(false);
    setEditingLanguage(null);
    };

  const tabs: { key: ColangTab; defaultLabel: string; icon: React.ReactNode }[] = [
    { key: 'wordGenerator', defaultLabel: 'Gerador de Palavras', icon: <MaterialAutoStoriesIcon className="w-5 h-5" /> },
    { key: 'wordEvolver', defaultLabel: 'Evolução de Palavras', icon: <MaterialPsychologyIcon className="w-5 h-5" /> },
    { key: 'lexicon', defaultLabel: 'Lexicón', icon: <MaterialTranslateIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="flex h-full">
      <LanguagePanel
        languages={languages as any[]}
        isLoading={isLoading}
        activeLanguageId={activeLanguageId}
        onSetActiveLanguageId={setActiveLanguageId}
        onEditLanguage={handleEditLanguage}
        onCreateLanguage={handleCreateLanguage}
        currentThemeStyles={currentThemeStyles}
        translations={translations}
        successMessage={successMessage}
        errorMessage={errorMessage}
      />
      <div className={`flex-1 flex flex-col ${currentThemeStyles.mainPanelClasses}`}>
        <header className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm">ColangBuilder</h2>
          <MaterialTranslateIcon className={`w-5 h-5 ${currentThemeStyles.cardTitleBarIconColorClass}`} />
        </header>
        <div className="p-4 overflow-y-auto">
          {!activeLanguage ? (
            <div className={`text-center py-12 ${currentThemeStyles.mutedTextClasses}`}>
              <MaterialTranslateIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.textSecondaryClasses}`}>Nenhum idioma selecionado</h3>
              <p className="mb-4">Crie ou selecione um idioma para começar.</p>
              <button onClick={handleCreateLanguage} className={`${currentThemeStyles.primaryButtonClasses} px-4 py-2`}>Criar Idioma</button>
            </div>
          ) : (
            <>
              <div className="flex space-x-1 mb-4 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center px-4 py-2 rounded-lg whitespace-nowrap ${
                      activeTab === tab.key ? currentThemeStyles.activeTabClasses : currentThemeStyles.inactiveTabClasses
                    }`}
                  >
                    {tab.icon}
                    <span className="ml-2">{tab.defaultLabel}</span>
                  </button>
                ))}
              </div>
              <div className={currentThemeStyles.cardClasses}>
                {activeTab === 'wordGenerator' && (
                  <WordGenerator language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />
                )}
                {activeTab === 'wordEvolver' && (
                  <WordEvolver language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />
                )}
                {activeTab === 'lexicon' && (
                  <LexiconBrowser language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />
                )}
              </div>
            </>
          )}
        </div>
      </div>
      {isCreatorOpen && (
        <LanguageCreator
          language={editingLanguage}
          currentThemeStyles={currentThemeStyles}
          translations={translations}
          onSave={handleSaveLanguage}
          onCancel={() => { setIsCreatorOpen(false); setEditingLanguage(null); }}
        />
      )}
    </div>
  );
};