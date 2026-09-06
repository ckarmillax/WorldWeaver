import React from 'react';
import { motion, AnimatePresence, type Easing } from 'framer-motion';

interface PageTransitionProps {
  children: React.ReactNode;
  /** Chave única para detectar mudança de página */
  pageKey: string;
  className?: string;
}

const easeOut: Easing = [0, 0, 0.2, 1];
const easeIn: Easing = [0.4, 0, 1, 1];

const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: easeOut,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.15,
      ease: easeIn,
    },
  },
};

/**
 * PageTransition — animação suave de entrada/saída entre telas.
 * 
 * Envolvê-lo ao redor de cada view no MainApplication cria
 * transições fluidas sem alterar o conteúdo.
 * 
 * Uso: <PageTransition pageKey={currentView}>{children}</PageTransition>
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  pageKey,
  className = '',
}) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pageKey}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default PageTransition;
