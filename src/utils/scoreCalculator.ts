import { Task, ShortTermGoal, LongTermGoal, SuccessScoreBreakdown } from '../types';

export const calculateSuccessScore = (
  tasks: Task[],
  shortGoals: ShortTermGoal[],
  longGoals: LongTermGoal[],
  currentStreak: number
): SuccessScoreBreakdown => {
  if (tasks.length === 0) {
    return {
      score: 100,
      tasksCompletedPoints: 50,
      priorityBonus: 20,
      goalProgressPoints: 20,
      streakBonus: 10
    };
  }

  // 1. Base Task Completion (0 - 50 points)
  const completedTasks = tasks.filter(t => t.completed);
  const taskRatio = completedTasks.length / tasks.length;
  const tasksCompletedPoints = Math.round(taskRatio * 50);

  // 2. Priority Weighting (0 - 20 points)
  const totalPriorityWeight = tasks.reduce((sum, t) => {
    const weight = t.priority === 'critical' ? 4 : t.priority === 'high' ? 3 : t.priority === 'medium' ? 2 : 1;
    return sum + weight;
  }, 0);

  const completedPriorityWeight = completedTasks.reduce((sum, t) => {
    const weight = t.priority === 'critical' ? 4 : t.priority === 'high' ? 3 : t.priority === 'medium' ? 2 : 1;
    return sum + weight;
  }, 0);

  const priorityRatio = totalPriorityWeight > 0 ? completedPriorityWeight / totalPriorityWeight : 1;
  const priorityBonus = Math.round(priorityRatio * 20);

  // 3. Goal Milestones Progress (0 - 20 points)
  let totalMilestoneItems = 0;
  let completedMilestoneItems = 0;

  shortGoals.forEach(g => {
    g.milestones.forEach(m => {
      totalMilestoneItems++;
      if (m.completed) completedMilestoneItems++;
    });
  });

  longGoals.forEach(g => {
    g.milestones.forEach(m => {
      totalMilestoneItems++;
      if (m.completed) completedMilestoneItems++;
    });
  });

  const goalRatio = totalMilestoneItems > 0 ? completedMilestoneItems / totalMilestoneItems : 0.8;
  const goalProgressPoints = Math.round(goalRatio * 20);

  // 4. Streak Bonus (0 - 10 points)
  const streakBonus = Math.min(10, Math.round((currentStreak / 7) * 10));

  const totalScore = Math.min(100, Math.max(0, tasksCompletedPoints + priorityBonus + goalProgressPoints + streakBonus));

  return {
    score: totalScore,
    tasksCompletedPoints,
    priorityBonus,
    goalProgressPoints,
    streakBonus
  };
};
