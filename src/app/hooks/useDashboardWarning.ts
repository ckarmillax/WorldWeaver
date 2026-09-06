import { useState, useRef, useCallback } from 'react';

/**
 * Hook para o aviso flutuante do dashboard (auto-save).
 * Mostra o aviso por ~6s com animação de entrada/saída.
 */
export function useDashboardWarning() {
  const [dashboardWarningVisible, setDashboardWarningVisible] = useState(false);
  const [dashboardWarningAnimation, setDashboardWarningAnimation] = useState('');
  const dashboardWarningTimerRef = useRef<number | undefined>(undefined);
  const dashboardWarningFadeOutTimerRef = useRef<number | undefined>(undefined);

  const showWarning = useCallback(() => {
    if (dashboardWarningTimerRef.current) clearTimeout(dashboardWarningTimerRef.current);
    if (dashboardWarningFadeOutTimerRef.current) clearTimeout(dashboardWarningFadeOutTimerRef.current);
    setDashboardWarningVisible(true);
    setDashboardWarningAnimation('animate-fade-in-scale-up');
    dashboardWarningTimerRef.current = window.setTimeout(() => {
      setDashboardWarningAnimation('animate-modal-close');
      dashboardWarningFadeOutTimerRef.current = window.setTimeout(() => {
        setDashboardWarningVisible(false);
      }, 300);
    }, 5700);
  }, []);

  const hideWarning = useCallback(() => {
    if (dashboardWarningTimerRef.current) clearTimeout(dashboardWarningTimerRef.current);
    if (dashboardWarningFadeOutTimerRef.current) clearTimeout(dashboardWarningFadeOutTimerRef.current);
    setDashboardWarningVisible(false);
  }, []);

  return {
    dashboardWarningVisible,
    dashboardWarningAnimation,
    dashboardWarningTimerRef,
    dashboardWarningFadeOutTimerRef,
    setDashboardWarningVisible,
    showWarning,
    hideWarning,
  };
}
