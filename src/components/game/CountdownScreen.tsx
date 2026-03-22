'use client';

import React, { useState, useEffect } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Clock, AlertTriangle } from 'lucide-react';

export function CountdownScreen() {
  const { haptic } = useTelegram();
  const colors = useThemeColors();
  const { game, letter } = useGameStore();
  
  const [countdown, setCountdown] = useState(20);
  const [alert10, setAlert10] = useState(false);
  const [alert5, setAlert5] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        const newCount = Math.max(0, prev - 1);
        
        // Alerts
        if (newCount === 10 && !alert10) {
          setAlert10(true);
          haptic.notification('warning');
        }
        if (newCount === 5 && !alert5) {
          setAlert5(true);
          haptic.notification('error');
        }
        
        return newCount;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [alert10, alert5, haptic]);

  // Calculate color based on time
  const getTimerColor = () => {
    if (countdown <= 5) return colors.destructiveColor;
    if (countdown <= 10) return '#f59e0b'; // amber
    return colors.buttonColor;
  };

  const progressPercent = (countdown / 20) * 100;

  return (
    <div 
      className="min-h-screen p-4 flex flex-col items-center justify-center"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Alert Banner */}
      {countdown <= 10 && (
        <div 
          className="w-full max-w-md mb-6 p-3 rounded-lg flex items-center gap-2 animate-pulse"
          style={{ 
            backgroundColor: countdown <= 5 
              ? colors.destructiveColor + '20' 
              : '#f59e0b20',
            color: getTimerColor()
          }}
        >
          <AlertTriangle className="w-5 h-5" />
          <span className="font-medium">
            {countdown <= 5 ? 'Hurry up! Time is almost up!' : '10 seconds remaining!'}
          </span>
        </div>
      )}

      {/* Timer Circle */}
      <div 
        className="relative w-64 h-64 rounded-full flex items-center justify-center mb-6"
        style={{ 
          backgroundColor: colors.secondaryBackgroundColor,
          boxShadow: `0 0 0 8px ${getTimerColor()}40`
        }}
      >
        <div className="text-center">
          <Clock 
            className="w-12 h-12 mx-auto mb-2"
            style={{ color: getTimerColor() }}
          />
          <div 
            className="text-7xl font-bold"
            style={{ color: getTimerColor() }}
          >
            {countdown}
          </div>
          <div style={{ color: colors.hintColor }}>
            seconds
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md mb-6">
        <Progress 
          value={progressPercent} 
          className="h-3"
        />
      </div>

      {/* Message */}
      <Card 
        className="w-full max-w-md text-center"
        style={{ backgroundColor: colors.secondaryBackgroundColor }}
      >
        <CardContent className="p-4">
          <h2 className="text-xl font-bold mb-2">Time Running Out!</h2>
          <p style={{ color: colors.hintColor }}>
            A player has finished! Complete your answers before time runs out.
          </p>
          {letter && (
            <div className="mt-4">
              <span style={{ color: colors.hintColor }}>Letter: </span>
              <span 
                className="text-2xl font-bold"
                style={{ color: colors.accentColor }}
              >
                {letter}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
