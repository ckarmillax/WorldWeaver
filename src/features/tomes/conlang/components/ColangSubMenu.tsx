/**
 * ColangSubMenu — Tela principal do modulo de conlangs
 */
import React, { useState, useMemo } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import { MaterialTranslateIcon, MaterialAutoStoriesIcon, MaterialPsychologyIcon } from "@/shared/components/MaterialIcons";
import { WindowControls } from "@/shared/components/CommonControls";
import { LanguagePanel } from "@/features/tomes/conlang/components/LanguagePanel";
import { LanguageCreator } from "@/features/tomes/conlang/components/LanguageCreator";
import { WordGenerator } from "@/features/tomes/conlang/components/wg/WordGenerator";
import { WordEvolver } from "@/features/tomes/conlang/components/we/WordEvolver";
import { LexiconBrowser } from "@/features/tomes/conlang/components/lex/LexiconBrowser";
import { CharGroupEditor } from "@/features/tomes/conlang/components/CharGroupEditor";
import { SoundChangeEditor } from "@/features/tomes/conlang/components/SoundChangeEditor";
import { MorphoSyntaxEditor } from "@/features/tomes/conlang/components/MorphoSyntaxEditor";
import { ConceptListEditor } from "@/features/tomes/conlang/components/ConceptListEditor";
import type { Language } from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";

type ColangTab = "charGroups" | "soundChanges" | "morphoSyntax" | "concepts" | "wordGenerator" | "wordEvolver" | "lexicon";

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
  worldId?: number | null;
}

export const ColangSubMenu: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId, worldId = null }) => {
  const { data: languages, isLoading, add: addLanguage } = useConlangDB<Language>("conlang_languages", activeUserId);
  const [activeLanguageId, setActiveLanguageId] = useState<number | null>(null);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ColangTab>("wordGenerator");
  const [editingLanguage, setEditingLanguage] = useState<Language | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeLanguage = useMemo(() => {
    if (activeLanguageId === null) return null;
    return languages.find((l) => l.id === activeLanguageId) || null;
  }, [languages, activeLanguageId]);

  const openCreator = () => { setEditingLanguage(null); setIsCreatorOpen(true); };
  const openEditor = (lang: Language) => { setEditingLanguage(lang); setIsCreatorOpen(true); };

  const handleSave = async (data: Partial<Language>) => {
    try {
      if (editingLanguage) {
        await addLanguage(data as unknown as Language);
      } else {
        const slug = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2);
        const newId = await addLanguage({
          slug, name: data.name || "Novo Idioma", displayName: data.displayName || data.name || "Novo Idioma",
          description: data.description || "", worldId, direction: data.direction || "ltr", scriptType: data.scriptType || "latin",
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), userId: activeUserId,
        } as unknown as Language);
        setActiveLanguageId(typeof newId === "number" ? newId : null);
      }
      setSuccessMessage(editingLanguage ? "Idioma atualizado!" : "Idioma criado!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Erro ao salvar");
    }
    setIsCreatorOpen(false); setEditingLanguage(null);
  };

  const tabs = [
    { key: "charGroups" as const, label: "Grupos de Caracteres", icon: <MaterialTranslateIcon className="w-5 h-5" /> },
    { key: "soundChanges" as const, label: "Regras de Evolução", icon: <MaterialAutoStoriesIcon className="w-5 h-5" /> },
    { key: "morphoSyntax" as const, label: "Morfossintaxe", icon: <MaterialTranslateIcon className="w-5 h-5" /> },
    { key: "concepts" as const, label: "Conceitos/Swadesh", icon: <MaterialTranslateIcon className="w-5 h-5" /> },
    { key: "wordGenerator" as const, label: "Gerador de Palavras", icon: <MaterialAutoStoriesIcon className="w-5 h-5" /> },
    { key: "wordEvolver" as const, label: "Evolucao de Palavras", icon: <MaterialPsychologyIcon className="w-5 h-5" /> },
    { key: "lexicon" as const, label: "Lexicon", icon: <MaterialTranslateIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="flex h-full flex-col sm:flex-row">
      <LanguagePanel
        languages={languages}
        isLoading={isLoading}
        activeLanguageId={activeLanguageId}
        onSetActiveLanguageId={setActiveLanguageId}
        onEditLanguage={openEditor}
        onCreateLanguage={openCreator}
        currentThemeStyles={currentThemeStyles}
        translations={translations}
        successMessage={successMessage}
        errorMessage={errorMessage}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <header className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm">ColangBuilder</h2>
          <MaterialTranslateIcon className={`w-5 h-5 ${currentThemeStyles.cardTitleBarIconColorClass}`} />
        </header>
        <div className="p-4 overflow-y-auto">
          {!activeLanguage ? (
            <div className="text-center py-12 opacity-60">
              <MaterialTranslateIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>Nenhum idioma selecionado</h3>
              <p className="mb-4">Crie ou selecione um idioma para comecar.</p>
              <button onClick={openCreator} className={`${currentThemeStyles.primaryButtonClasses} px-4 py-2`}>Criar Idioma</button>
            </div>
          ) : (
            <>
              <div className="flex space-x-1 mb-4 overflow-x-auto">
                {tabs.map((tab) => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center px-4 py-2 rounded-lg whitespace-nowrap ${activeTab === tab.key ? currentThemeStyles.primaryButtonClasses : currentThemeStyles.secondaryButtonClasses}`}>
                    {tab.icon}<span className="ml-2">{tab.label}</span>
                  </button>
                ))}
              </div>
              <div className={currentThemeStyles.cardClasses}>
                {activeTab === "charGroups" && <CharGroupEditor language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "soundChanges" && <SoundChangeEditor language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "morphoSyntax" && <MorphoSyntaxEditor language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "concepts" && <ConceptListEditor language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "wordGenerator" && <WordGenerator language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "wordEvolver" && <WordEvolver language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
                {activeTab === "lexicon" && <LexiconBrowser language={activeLanguage} currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} />}
              </div>
            </>
          )}
        </div>
      </div>
      {isCreatorOpen && (
        <LanguageCreator language={editingLanguage} currentThemeStyles={currentThemeStyles} translations={translations} onSave={handleSave} onCancel={() => { setIsCreatorOpen(false); setEditingLanguage(null); }} />
      )}
    </div>
  );
};

export default ColangSubMenu;