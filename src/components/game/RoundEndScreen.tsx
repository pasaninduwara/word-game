'use client';

import React from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, ChevronRight, Medal, Crown } from 'lucide-react';

export function RoundEndScreen() {
  const { haptic } = useTelegram();
  const colors = useThemeColors();
  const { 
    game, 
    players, 
    currentRound,
    currentPlayer,
    isAdmin,
    nextRound 
  } = useGameStore();

  if (!game) return null;

  const sortedPlayers = [...players].sort((a, b) => b.totalScore - a.totalScore);
  const roundWinner = sortedPlayers[0];
  const isLastRound = game.currentRound >= game.totalRounds;

  const handleNextRound = () => {
    nextRound();
    haptic.notification('success');
  };

  return (
    <div 
      className="min-h-screen p-4 flex flex-col"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <Badge variant="outline" className="mb-2">
          Round {game.currentRound} Complete!
        </Badge>
        <h1 className="text-3xl font-bold">Round Results</h1>
      </div>

      {/* Round Winner */}
      {roundWinner && (
        <Card 
          className="mb-6 text-center overflow-hidden"
          style={{ 
            background: 'linear-gradient(135deg, #fef3c7, #fcd34d)'
          }}
        >
          <CardContent className="p-6">
            <Trophy className="w-12 h-12 mx-auto mb-2 text-yellow-600" />
            <p className="text-sm text-yellow-700 mb-1">Round Winner</p>
            <div className="flex items-center justify-center gap-3">
              <Avatar className="w-12 h-12">
                {roundWinner.photoUrl ? (
                  <AvatarImage src={roundWinner.photoUrl} />
                ) : null}
                <AvatarFallback className="bg-yellow-500 text-white">
                  {roundWinner.firstName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xl font-bold text-yellow-900">
                {roundWinner.firstName}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Scoreboard */}
      <Card 
        className="flex-1"
        style={{ backgroundColor: colors.secondaryBackgroundColor }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Medal className="w-5 h-5" />
            Leaderboard
          </CardTitle>
        </CardHeader>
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
                        <span className="text-2xl">{medals[index]}</span>
                      ) : (
                        <span style={{ color: colors.hintColor }}>{index + 1}</span>
                      )}
                    </div>
                    <Avatar>
                      {player.photoUrl ? (
                        <AvatarImage src={player.photoUrl} />
                      ) : null}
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
                    <div className="text-2xl font-bold">{player.totalScore}</div>
                    <div className="text-sm" style={{ color: colors.hintColor }}>
                      points
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Next Round Button (Admin Only) */}
      {isAdmin && (
        <Button
          className="w-full h-14 mt-4 text-lg"
          style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
          onClick={handleNextRound}
        >
          {isLastRound ? 'See Final Results' : 'Start Next Round'}
          <ChevronRight className="w-5 h-5 ml-2" />
        </Button>
      )}

      {!isAdmin && (
        <div 
          className="text-center mt-4 p-3 rounded-lg"
          style={{ backgroundColor: colors.secondaryBackgroundColor, color: colors.hintColor }}
        >
          Waiting for admin to proceed...
        </div>
      )}
    </div>
  );
}
