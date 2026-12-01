import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface CopilotContextTarget {
  type: 'player' | 'club';
  id: number;
  name: string;
  initialPrompt?: string;
}

interface ScoutingCopilotContextValue {
  isOpen: boolean;
  target: CopilotContextTarget | null;
  openCopilot: (target?: CopilotContextTarget | null) => void;
  closeCopilot: () => void;
  toggleCopilot: () => void;
  setTarget: (target: CopilotContextTarget | null) => void;
}

const ScoutingCopilotContext = createContext<ScoutingCopilotContextValue | null>(null);

export function ScoutingCopilotProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [target, setTarget] = useState<CopilotContextTarget | null>(null);

  const openCopilot = useCallback((nextTarget?: CopilotContextTarget | null) => {
    if (nextTarget !== undefined) {
      setTarget(nextTarget);
    }
    setIsOpen(true);
  }, []);

  const closeCopilot = useCallback(() => setIsOpen(false), []);
  const toggleCopilot = useCallback(() => setIsOpen((prev) => !prev), []);

  const value = useMemo(
    () => ({ isOpen, target, openCopilot, closeCopilot, toggleCopilot, setTarget }),
    [isOpen, target, openCopilot, closeCopilot, toggleCopilot],
  );

  return (
    <ScoutingCopilotContext.Provider value={value}>
      {children}
    </ScoutingCopilotContext.Provider>
  );
}

export function useScoutingCopilotOptional(): ScoutingCopilotContextValue | null {
  return useContext(ScoutingCopilotContext);
}

export function useScoutingCopilot(): ScoutingCopilotContextValue {
  const ctx = useContext(ScoutingCopilotContext);
  if (!ctx) {
    throw new Error('useScoutingCopilot must be used within ScoutingCopilotProvider');
  }
  return ctx;
}
