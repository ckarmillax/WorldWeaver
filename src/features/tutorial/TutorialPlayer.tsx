import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { TutorialStep, Translations } from '@/core/types'; // Added Translations
import { tutorialSteps } from '@/features/tutorial/tutorialData';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialArrowBackIcon, MaterialArrowForwardIcon, MaterialCloseIcon, MaterialSchoolIcon } from '@/shared/components/MaterialIcons';
import { appImages } from '@/assets/images';

interface TutorialPlayerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; // Added
  onGoBack: () => void; 
}

const TutorialPlayer: React.FC<TutorialPlayerProps> = ({ currentThemeStyles, translations, onGoBack }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentStep: TutorialStep | undefined = tutorialSteps[currentStepIndex];

  const goToNextStep = () => {
    if (currentStepIndex < tutorialSteps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onGoBack(); 
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        goToNextStep();
      } else if (event.key === 'ArrowLeft') {
        goToPreviousStep();
      } else if (event.key === 'Escape') {
        onGoBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentStepIndex, onGoBack]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentStep) {
    return (
      <div className={`${currentThemeStyles.cardClasses} p-6 flex flex-col items-center justify-center min-h-screen`}>
        <p>{translations['tutorial.notFound'] || "Fim do tutorial ou passo não encontrado."}</p>
        <button
          onClick={onGoBack}
          className={`${currentThemeStyles.primaryButtonClasses} mt-4`}
        >
          {translations['tutorial.backToDashboard'] || "Voltar ao Painel"}
        </button>
      </div>
    );
  }
  
  const playerContainerClasses = `${currentThemeStyles.cardClasses} flex flex-col h-screen max-h-screen overflow-hidden`;
  const contentContainerClasses = `flex-grow p-6 md:p-8 lg:p-10 overflow-y-auto custom-scrollbar ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;

  const stepTitle = translations[currentStep.titleKey] || currentStep.titleKey;
  const stepContent = translations[currentStep.contentKey] || currentStep.contentKey;

  return (
    <div className={playerContainerClasses} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>
      <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0`}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
          <MaterialSchoolIcon className="w-4 h-4 mr-2" />
          {translations['tutorial.modalTitle'] || "Modo Tutorial"} ({currentStepIndex + 1}/{tutorialSteps.length})
        </h2>
        <button
          onClick={onGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
          aria-label={translations['tutorial.closeTutorial'] || "Fechar Tutorial"}
          title={translations['tutorial.closeTutorial'] || "Fechar Tutorial"}
        >
          <MaterialCloseIcon className="w-4 h-4" />
        </button>
      </div>

      <div className={contentContainerClasses}>
        <div className="max-w-3xl mx-auto">
          <h3 className={`text-2xl md:text-3xl font-bold mb-4 ${currentThemeStyles.welcomeGradientClasses}`}>
            {stepTitle}
          </h3>
          {currentStep.image && ( 
            <div className="my-4 flex justify-center">
              <img
                src={appImages.rina}
                alt="Rina"
                className="w-32 h-32 rounded-full object-cover shadow-md"
              />
            </div>
          )}
          <div
            className="prose prose-sm md:prose-base max-w-none"
            dangerouslySetInnerHTML={{ __html: stepContent.replace(/<ul>/g, '<ul class="list-disc list-inside space-y-1 pl-2">').replace(/<li>/g, '<li class="leading-relaxed">') }}
            style={{ color: 'inherit' }}
          />
        </div>
      </div>

      <div className={`flex-shrink-0 p-4 border-t ${currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'border-black/20' : currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0].replace('border-b','border-t') || 'border-t border-gray-700/50'}`}>
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <button
            onClick={goToPreviousStep}
            disabled={currentStepIndex === 0}
            className={`${currentThemeStyles.secondaryButtonClasses} flex items-center disabled:opacity-50`}
            aria-label={translations['tutorial.previousStep'] || "Passo Anterior"}
          >
            <MaterialArrowBackIcon className="w-5 h-5 mr-1" />
            {translations['tutorial.previous'] || "Anterior"}
          </button>
          
          <span className="text-xs opacity-80">
            {translations['tutorial.stepIndicatorPrefix'] || "Passo"} {currentStepIndex + 1} {translations['tutorial.stepIndicatorOf'] || "de"} {tutorialSteps.length}
          </span>

          <button
            onClick={goToNextStep}
            className={`${currentThemeStyles.primaryButtonClasses} flex items-center`}
            aria-label={currentStepIndex === tutorialSteps.length - 1 ? (translations['tutorial.finishTutorial'] || "Finalizar Tutorial") : (translations['tutorial.nextStep'] || "Próximo Passo")}
          >
            {currentStepIndex === tutorialSteps.length - 1 ? (translations['tutorial.finish'] || 'Finalizar') : (translations['tutorial.next'] || 'Próximo')}
            {currentStepIndex < tutorialSteps.length - 1 && <MaterialArrowForwardIcon className="w-5 h-5 ml-1" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorialPlayer;