import { useState, useCallback } from 'react';
import type { MainApplicationView } from '@/core/types';

interface UseWidgetManagementOptions {
  navigateTo: (view: MainApplicationView) => void;
  onCloseUserManualCompletelyGlobal: () => void;
}

/**
 * Hook que gerencia o estado de widgets minimizados (RPG System, User Menu, User Manual)
 * e seus respectivos handlers de navegação, minimizar e restaurar.
 * Nota: Dice Roller é gerenciado no App.tsx e passado via props.
 */
export function useWidgetManagement({
  navigateTo,
  onCloseUserManualCompletelyGlobal,
}: UseWidgetManagementOptions) {
  // RPG System widget
  const [isRPGSystemMinimized, setIsRPGSystemMinimized] = useState(false);
  const [rpgSystemReturnView, setRPGSystemReturnView] = useState<MainApplicationView>('dashboard');

  // User Menu widget
  const [isUserMenuMinimized, setIsUserMenuMinimized] = useState(false);
  const [userMenuReturnView, setUserMenuReturnView] = useState<MainApplicationView>('dashboard');

  // User Manual widget
  const [isUserManualGloballyMinimized, setIsUserManualGloballyMinimized] = useState(false);
  const [userManualReturnView, setUserManualReturnViewState] = useState<MainApplicationView>('dashboard');

  const navigateToRPGSystem = useCallback((currentView: MainApplicationView) => {
    if (currentView !== 'rpgSystem') setRPGSystemReturnView(currentView);
    setIsRPGSystemMinimized(false);
    navigateTo('rpgSystem');
  }, [navigateTo]);

  const navigateToUserMenuApp = useCallback((currentView: MainApplicationView) => {
    if (currentView !== 'userMenuApp') setUserMenuReturnView(currentView);
    setIsUserMenuMinimized(false);
    navigateTo('userMenuApp');
  }, [navigateTo]);

  const navigateToUserManual = useCallback((currentView: MainApplicationView) => {
    if (currentView !== 'userManual') setUserManualReturnViewState(currentView);
    setIsUserManualGloballyMinimized(false);
    navigateTo('userManual');
  }, [navigateTo]);

  const handleMinimizeUserManual = useCallback(() => {
    setIsUserManualGloballyMinimized(true);
    navigateTo(userManualReturnView || 'settingsSubMenu');
  }, [navigateTo, userManualReturnView]);

  const handleCloseUserManualCompletely = useCallback(() => {
    onCloseUserManualCompletelyGlobal();
    navigateTo(userManualReturnView || 'settingsSubMenu');
  }, [onCloseUserManualCompletelyGlobal, navigateTo, userManualReturnView]);

  const handleRestoreUserManual = useCallback(() => {
    setIsUserManualGloballyMinimized(false);
    navigateTo('userManual');
  }, [navigateTo]);

  return {
    // RPG System
    isRPGSystemMinimized, setIsRPGSystemMinimized,
    rpgSystemReturnView, setRPGSystemReturnView,
    navigateToRPGSystem,
    // User Menu
    isUserMenuMinimized, setIsUserMenuMinimized,
    userMenuReturnView, setUserMenuReturnView,
    navigateToUserMenuApp,
    // User Manual
    isUserManualGloballyMinimized, setIsUserManualGloballyMinimized,
    userManualReturnView, setUserManualReturnView: setUserManualReturnViewState,
    navigateToUserManual,
    handleMinimizeUserManual,
    handleCloseUserManualCompletely,
    handleRestoreUserManual,
  };
}
