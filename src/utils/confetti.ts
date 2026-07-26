import confetti from 'canvas-confetti';

export const triggerTaskConfetti = () => {
  try {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#22c55e', '#10b981', '#3b82f6', '#8b5cf6', '#eab308']
    });
  } catch (e) {
    console.error('Confetti trigger failed:', e);
  }
};

export const triggerGoalConfetti = () => {
  try {
    const end = Date.now() + 1.5 * 1000;
    const colors = ['#eab308', '#22c55e', '#3b82f6', '#ec4899'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  } catch (e) {
    console.error('Goal confetti failed:', e);
  }
};
