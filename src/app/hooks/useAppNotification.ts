// components/hooks/useAppNotification.ts
//
// Hook de notificação temporizada extraído do MainApplication (Fase 3).
// Comportamento idêntico ao código original: 8s de exibição, auto-dismiss,
// timer reiniciado a cada nova notificação.
import { useCallback, useRef, useState } from 'react';

export type AppNotification = {
  type: 'warning' | 'success';
  messageKey: string;
};

const NOTIFICATION_DURATION_MS = 8000; // 8 seconds for the warning message to be read

export const useAppNotification = () => {
  const [notification, setNotification] = useState<AppNotification | null>(null);
  const notificationTimeoutRef = useRef<number | undefined>(undefined);

  const showNotification = useCallback((args: AppNotification) => {
    if (notificationTimeoutRef.current) {
      window.clearTimeout(notificationTimeoutRef.current);
    }
    setNotification({ type: args.type, messageKey: args.messageKey });
    notificationTimeoutRef.current = window.setTimeout(() => {
      setNotification(null);
    }, NOTIFICATION_DURATION_MS);
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return { notification, showNotification, dismissNotification };
};
