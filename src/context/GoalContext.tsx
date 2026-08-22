import React, { createContext, useContext, useEffect, useState } from 'react';
import { ShortTermGoal, LongTermGoal, Milestone, SubTask } from '../types';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../utils/storage';
import { INITIAL_SHORT_GOALS, INITIAL_LONG_GOALS } from '../utils/sampleData';
import { triggerGoalConfetti } from '../utils/confetti';
import { soundManager } from '../utils/sound';

interface GoalContextType {
  shortGoals: ShortTermGoal[];
  longGoals: LongTermGoal[];
  addShortGoal: (goal: Omit<ShortTermGoal, 'id' | 'createdAt' | 'archived'>) => void;
  updateShortGoal: (id: string, updates: Partial<ShortTermGoal>) => void;
  deleteShortGoal: (id: string) => void;
  toggleShortGoalMilestone: (goalId: string, milestoneId: string) => void;
  addLongGoal: (goal: Omit<LongTermGoal, 'id' | 'createdAt' | 'archived'>) => void;
  updateLongGoal: (id: string, updates: Partial<LongTermGoal>) => void;
  deleteLongGoal: (id: string) => void;
  toggleLongGoalMilestone: (goalId: string, milestoneId: string) => void;
}

const GoalContext = createContext<GoalContextType | undefined>(undefined);

export const GoalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shortGoals, setShortGoals] = useState<ShortTermGoal[]>(() => {
    return getStorageData(STORAGE_KEYS.SHORT_GOALS, []);
  });

  const [longGoals, setLongGoals] = useState<LongTermGoal[]>(() => {
    return getStorageData(STORAGE_KEYS.LONG_GOALS, []);
  });

  useEffect(() => {
    setStorageData(STORAGE_KEYS.SHORT_GOALS, shortGoals);
  }, [shortGoals]);

  useEffect(() => {
    setStorageData(STORAGE_KEYS.LONG_GOALS, longGoals);
  }, [longGoals]);

  const addShortGoal = (goalData: Omit<ShortTermGoal, 'id' | 'createdAt' | 'archived'>) => {
    const newGoal: ShortTermGoal = {
      ...goalData,
      id: `sg-${Date.now()}`,
      archived: false,
      createdAt: new Date().toISOString()
    };
    setShortGoals(prev => [newGoal, ...prev]);
  };

  const updateShortGoal = (id: string, updates: Partial<ShortTermGoal>) => {
    setShortGoals(prev => prev.map(g => (g.id === id ? { ...g, ...updates } : g)));
  };

  const deleteShortGoal = (id: string) => {
    setShortGoals(prev => prev.filter(g => g.id !== id));
    const deletedIds = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
    setStorageData(STORAGE_KEYS.DELETED_IDS, Array.from(new Set([...deletedIds, id])));
  };

  const toggleShortGoalMilestone = (goalId: string, milestoneId: string) => {
    setShortGoals(prev =>
      prev.map(g => {
        if (g.id === goalId) {
          const updatedMilestones: SubTask[] = g.milestones.map(m => {
            if (m.id === milestoneId) {
              const isCompleting = !m.completed;
              if (isCompleting) {
                triggerGoalConfetti();
                soundManager.playTaskCompleteSound();
              }
              return { ...m, completed: isCompleting };
            }
            return m;
          });

          const allDone = updatedMilestones.every(m => m.completed);
          return {
            ...g,
            milestones: updatedMilestones,
            status: allDone ? 'Completed' : g.status === 'Completed' ? 'In Progress' : g.status
          };
        }
        return g;
      })
    );
  };

  const addLongGoal = (goalData: Omit<LongTermGoal, 'id' | 'createdAt' | 'archived'>) => {
    const newGoal: LongTermGoal = {
      ...goalData,
      id: `lg-${Date.now()}`,
      archived: false,
      createdAt: new Date().toISOString()
    };
    setLongGoals(prev => [newGoal, ...prev]);
  };

  const updateLongGoal = (id: string, updates: Partial<LongTermGoal>) => {
    setLongGoals(prev => prev.map(g => (g.id === id ? { ...g, ...updates } : g)));
  };

  const deleteLongGoal = (id: string) => {
    setLongGoals(prev => prev.filter(g => g.id !== id));
    const deletedIds = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
    setStorageData(STORAGE_KEYS.DELETED_IDS, Array.from(new Set([...deletedIds, id])));
  };

  const toggleLongGoalMilestone = (goalId: string, milestoneId: string) => {
    setLongGoals(prev =>
      prev.map(g => {
        if (g.id === goalId) {
          const updatedMilestones: Milestone[] = g.milestones.map(m => {
            if (m.id === milestoneId) {
              const isCompleting = !m.completed;
              if (isCompleting) {
                triggerGoalConfetti();
                soundManager.playTaskCompleteSound();
              }
              return { ...m, completed: isCompleting };
            }
            return m;
          });
          return { ...g, milestones: updatedMilestones };
        }
        return g;
      })
    );
  };

  return (
    <GoalContext.Provider
      value={{
        shortGoals,
        longGoals,
        addShortGoal,
        updateShortGoal,
        deleteShortGoal,
        toggleShortGoalMilestone,
        addLongGoal,
        updateLongGoal,
        deleteLongGoal,
        toggleLongGoalMilestone
      }}
    >
      {children}
    </GoalContext.Provider>
  );
};

export const useGoals = (): GoalContextType => {
  const context = useContext(GoalContext);
  if (!context) {
    throw new Error('useGoals must be used within a GoalProvider');
  }
  return context;
};
