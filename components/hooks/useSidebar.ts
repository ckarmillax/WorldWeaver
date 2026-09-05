import { useState, useRef, useCallback } from 'react';

/**
 * Hook para o comportamento do sidebar (abrir/fechar/lock com timers).
 */
export function useSidebar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarLockedOpen, setSidebarLockedOpen] = useState(false);
  const sidebarCloseTimeoutRef = useRef<number | undefined>(undefined);

  const handleSidebarButtonClick = useCallback(() => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
    setIsSidebarOpen(prev => {
      if (prev) {
        setSidebarLockedOpen(false);
        return false;
      } else {
        setSidebarLockedOpen(true);
        return true;
      }
    });
  }, []);

  const handleSidebarButtonMouseEnter = useCallback(() => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
    if (!sidebarLockedOpen) {
      setIsSidebarOpen(true);
    }
  }, [sidebarLockedOpen]);

  const handleSidebarButtonMouseLeave = useCallback(() => {
    if (!sidebarLockedOpen) {
      sidebarCloseTimeoutRef.current = window.setTimeout(() => {
        setIsSidebarOpen(false);
      }, 300);
    }
  }, [sidebarLockedOpen]);

  const handleSidebarContentMouseEnter = useCallback(() => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
  }, []);

  const handleSidebarContentMouseLeave = useCallback(() => {
    if (!sidebarLockedOpen) {
      setIsSidebarOpen(false);
    }
  }, [sidebarLockedOpen]);

  const handleSidebarExplicitClose = useCallback(() => {
    setIsSidebarOpen(false);
    setSidebarLockedOpen(false);
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
  }, []);

  return {
    isSidebarOpen,
    setIsSidebarOpen,
    sidebarLockedOpen,
    setSidebarLockedOpen,
    sidebarCloseTimeoutRef,
    handleSidebarButtonClick,
    handleSidebarButtonMouseEnter,
    handleSidebarButtonMouseLeave,
    handleSidebarContentMouseEnter,
    handleSidebarContentMouseLeave,
    handleSidebarExplicitClose,
  };
}
