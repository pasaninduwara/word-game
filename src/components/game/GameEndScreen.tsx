'use client';

import React, { useEffect, useState } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Crown, Trophy, RotateCcw, LogOut, Sparkles } from 'lucide-react';

export function GameEndScreen() {
  const { haptic, close } = useTelegram();
  const colors = useThemeColors();
  const { 
    game, 
    players, 
    currentPlayer,
    isAdmin,
    playAgain,
    leaveGame 
  } = useGameStore();

  const [animate, setAnimate] = useState(false);
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number; color: string }>>([]);

  useEffect(() => {
    // Trigger animations
    setAnimate(true);
    haptic.notification('success');

    // Generate confetti
    const colors = ['#fbbf24', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
    const confettiArray = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setConfetti(confettiArray);
  }, [haptic]);

  if (!game) return null;

  const sortedPlayers = [...players].sort((a, b) => b.totalScore - a.totalScore);
  const winner = sortedPlayers[0];
  const second = sortedPlayers[1];
  const third = sortedPlayers[2];
  const myRank = sortedPlayers.findIndex(p => p.telegramId === currentPlayer?.telegramId) + 1;

  const handlePlayAgain = () => {
    playAgain();
    haptic.notification('success');
  };

  const handleExit = () => {
    leaveGame();
  };

  return (
    <div 
      className="min-h-screen p-4 flex flex-col relative overflow-hidden"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Confetti Animation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {confetti.map((c) => (
          <div
            key={c.id}
            className="absolute w-3 h-3 animate-bounce"
            style={{
              left: `${c.left}%`,
              top: '-20px',
              backgroundColor: c.color,
              borderRadius: Math.random() > 0.5 ? '50%' : '0',
              animation: `fall 3s ease-in-out ${c.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        @keyframes scale-in {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes slide-up {
          0% {
            transform: translateY(50px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>

      {/* Header */}
      <div 
        className="text-center mb-6"
        style={{
          animation: animate ? 'slide-up 0.5s ease-out' : 'none'
        }}
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="w-6 h-6 text-yellow-500" />
          <h1 className="text-3xl font-bold">Game Over!</h1>
          <Sparkles className="w-6 h-6 text-yellow-500" />
        </div>
        {currentPlayer && (
          <Badge variant="outline" className="text-lg px-4 py-1">
            You ranked #{myRank}
          </Badge>
        )}
      </div>

      {/* Winner Podium */}
      <div 
        className="flex items-end justify-center gap-4 mb-6"
        style={{
          animation: animate ? 'scale-in 0.5s ease-out 0.2s both' : 'none'
        }}
      >
        {/* Second Place */}
        {second && (
          <div className="flex flex-col items-center">
            <Avatar className="w-14 h-14 mb-2">
              {second.photoUrl ? <AvatarImage src={second.photoUrl} /> : null}
              <AvatarFallback className="bg-gray-400 text-white">
                {second.firstName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{second.firstName}</span>
            <span className="text-lg font-bold">{second.totalScore}</span>
            <div 
              className="w-16 h-16 rounded-t-lg flex items-center justify-center text-2xl mt-2"
              style={{ backgroundColor: '#d1d5db' }}
            >
              🥈
            </div>
          </div>
        )}

        {/* First Place */}
        {winner && (
          <div className="flex flex-col items-center -mt-8">
            <Trophy className="w-10 h-10 text-yellow-500 mb-2" />
            <Avatar className="w-18 h-18 mb-2 border-4 border-yellow-500">
              {winner.photoUrl ? <AvatarImage src={winner.photoUrl} /> : null}
              <AvatarFallback className="bg-yellow-500 text-white text-xl">
                {winner.firstName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="font-bold">{winner.firstName}</span>
            <span className="text-xl font-bold">{winner.totalScore}</span>
            <div 
              className="w-20 h-24 rounded-t-lg flex items-center justify-center text-3xl mt-2"
              style={{ backgroundColor: '#fbbf24' }}
            >
              🥇
            </div>
          </div>
        )}

        {/* Third Place */}
        {third && (
          <div className="flex flex-col items-center">
            <Avatar className="w-14 h-14 mb-2">
              {third.photoUrl ? <AvatarImage src={third.photoUrl} /> : null}
              <AvatarFallback className="bg-amber-600 text-white">
                {third.firstName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{third.firstName}</span>
            <span className="text-lg font-bold">{third.totalScore}</span>
            <div 
              className="w-16 h-12 rounded-t-lg flex items-center justify-center text-2xl mt-2"
              style={{ backgroundColor: '#d97706' }}
            >
              🥉
            </div>
          </div>
        )}
      </div>

      {/* Full Leaderboard */}
      <Card 
        className="flex-1 overflow-auto"
        style={{ 
          backgroundColor: colors.secondaryBackgroundColor,
          animation: animate ? 'slide-up 0.5s ease-out 0.4s both' : 'none'
        }}
      >
        <CardContent className="p-0">
          <div className="divide-y" style={{ borderColor: colors.hintColor + '20' }}>
            {sortedPlayers.map((player, index) => {
              const medals = ['🥇', '🥈', '🥉'];
              const isTopThree = index < 3;
              
              return (
                <div 
                  key={player.id}
                  className="flex items-center justify-between p-4"
                  style={{
                    backgroundColor: player.telegramId === currentPlayer?.telegramId 
                      ? colors.buttonColor + '10' 
                      : undefined
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 text-center">
                      {isTopThree ? (
                        <span className="text-xl">{medals[index]}</span>
                      ) : (
                        <span style={{ color: colors.hintColor }}>{index + 1}</span>
                      )}
                    </div>
                    <Avatar>
                      {player.photoUrl ? <AvatarImage src={player.photoUrl} /> : null}
                      <AvatarFallback 
                        style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
                      >
                        {player.firstName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{player.firstName}</span>
                        {player.telegramId === game.adminId && (
                          <Crown className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      {player.username && (
                        <span className="text-sm" style={{ color: colors.hintColor }}>
                          @{player.username}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold">{player.totalScore}</div>
                    <div className="text-xs" style={{ color: colors.hintColor }}>
                      points
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div 
        className="mt-4 space-y-2"
        style={{
          animation: animate ? 'slide-up 0.5s ease-out 0.6s both' : 'none'
        }}
      >
        {isAdmin && (
          <Button
            className="w-full h-14 text-lg"
            style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
            onClick={handlePlayAgain}
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Play Again
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full h-12"
          onClick={handleExit}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Exit to Home
        </Button>
      </div>
    </div>
  );
}
