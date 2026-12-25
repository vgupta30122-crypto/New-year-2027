import { useEffect, useState } from 'react';
import { TARGET_DATE_2027 } from '../constants/scenes.js';

function computeTimeLeft(targetMs) {
  const now = Date.now();
  const diff = targetMs - now;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isComplete: true,
    };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, totalMs: diff, isComplete: false };
}

export function useCountdown(targetDate = TARGET_DATE_2027) {
  const targetMs = targetDate.getTime();
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(targetMs));

  useEffect(() => {
    const tick = () => setTimeLeft(computeTimeLeft(targetMs));
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [targetMs]);

  return timeLeft;
}

export function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
