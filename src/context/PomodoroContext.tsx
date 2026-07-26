import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { soundManager } from '../utils/sound';

export type PomodoroMode = 'work' | 'shortBreak' | 'longBreak';
export type AmbientSound = 'none' | 'rain' | 'cafe' | 'forest' | 'whiteNoise';

interface PomodoroContextType {
  mode: PomodoroMode;
  timeLeft: number;
  isRunning: boolean;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setMode: (mode: PomodoroMode) => void;
  ambientSound: AmbientSound;
  setAmbientSound: (sound: AmbientSound) => void;
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
  isFocusOverlayOpen: boolean;
  openFocusOverlay: () => void;
  closeFocusOverlay: () => void;
  completedSessions: number;
}

const DURATIONS: Record<PomodoroMode, number> = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

export const PomodoroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<PomodoroMode>('work');
  const [timeLeft, setTimeLeft] = useState<number>(DURATIONS.work);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [ambientSound, setAmbientSound] = useState<AmbientSound>('none');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isFocusOverlayOpen, setIsFocusOverlayOpen] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  const audioLoopRef = useRef<HTMLAudioElement | null>(null);

  const setMode = (newMode: PomodoroMode) => {
    setModeState(newMode);
    setTimeLeft(DURATIONS[newMode]);
    setIsRunning(false);
  };

  const startTimer = () => setIsRunning(true);
  const pauseTimer = () => setIsRunning(false);
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(DURATIONS[mode]);
  };

  const openFocusOverlay = () => setIsFocusOverlayOpen(true);
  const closeFocusOverlay = () => setIsFocusOverlayOpen(false);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      soundManager.playTimerDoneSound();
      setIsRunning(false);
      if (mode === 'work') {
        setCompletedSessions(prev => prev + 1);
        setMode('shortBreak');
      } else {
        setMode('work');
      }
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft, mode]);

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        timeLeft,
        isRunning,
        startTimer,
        pauseTimer,
        resetTimer,
        setMode,
        ambientSound,
        setAmbientSound,
        activeTaskId,
        setActiveTaskId,
        isFocusOverlayOpen,
        openFocusOverlay,
        closeFocusOverlay,
        completedSessions
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
};

export const usePomodoro = (): PomodoroContextType => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
};
