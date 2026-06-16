/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  deadline: string;
  className?: string;
}

export default function CountdownTimer({ deadline, className = '' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!deadline) return 'No Cutoff Date';
      
      // Standarize the string for safe cross-browser parses
      let clean = deadline.trim();
      if (clean.includes(' ') && !clean.includes('T')) {
        clean = clean.replace(' ', 'T');
      }
      
      const parsedDate = new Date(clean);
      if (isNaN(parsedDate.getTime())) {
        return 'Invalid Date';
      }

      const difference = parsedDate.getTime() - Date.now();
      if (difference <= 0) {
        return 'Expired (已截止)';
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0 || days > 0) parts.push(`${hours}h`);
      parts.push(`${minutes}m`);
      parts.push(`${seconds}s`);

      return parts.join(' ');
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  return (
    <span className={`font-mono text-center inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-3xs hover:scale-[1.02] active:scale-95 transition-all text-orange-600 bg-orange-50 border border-orange-100 ${className}`}>
      <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
      <span>Countdown: {timeLeft}</span>
    </span>
  );
}
