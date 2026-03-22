'use client';

import React, { useState, useEffect } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/types/game';
import { ChevronLeft, ChevronRight, Check, Clock } from 'lucide-react';

export function GamePlayScreen() {
  const { haptic } = useTelegram();
  const colors = useThemeColors();
  const { 
    game, 
    currentRound, 
    letter, 
    currentCategory, 
    answers, 
    players,
    currentPlayer,
    submitAnswer, 
    playerDone,
    setCategory,
    setAnswer
  } = useGameStore();

  const [inputValue, setInputValue] = useState('');

  // Update input when category changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputValue(answers[currentCategory] || '');
  }, [currentCategory, answers]);

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setAnswer(currentCategory, value);
  };

  const handleSaveAnswer = () => {
    if (inputValue.trim()) {
      submitAnswer(currentCategory, inputValue.trim());
      haptic.notification('success');
    }
  };

  const handlePrevCategory = () => {
    if (currentCategory > 0) {
      setCategory(currentCategory - 1);
      haptic.impact('light');
    }
  };

  const handleNextCategory = () => {
    if (currentCategory < 5) {
      handleSaveAnswer();
      setCategory(currentCategory + 1);
      haptic.impact('light');
    }
  };

  const handleImDone = () => {
    // Save current answer first
    if (inputValue.trim()) {
      submitAnswer(currentCategory, inputValue.trim());
    }
    playerDone();
    haptic.notification('success');
  };

  // Count filled categories
  const filledCount = Object.values(answers).filter(a => a && a.trim().length > 0).length;
  const progressPercent = (filledCount / 6) * 100;

  // Check if player is done
  const isPlayerDone = currentPlayer?.isDone;

  // Count done players
  const donePlayersCount = players.filter(p => p.isDone).length;

  if (!game || !currentRound) return null;

  return (
    <div 
      className="min-h-screen p-4 flex flex-col"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Header with Letter */}
      <div className="text-center mb-6">
        <Badge variant="outline" className="mb-2">
          Round {game.currentRound} of {game.totalRounds}
        </Badge>
        <div 
          className="text-8xl font-bold mb-2"
          style={{ color: colors.accentColor }}
        >
          {letter}
        </div>
        <p style={{ color: colors.hintColor }}>
          Words must start with this letter
        </p>
      </div>

      {/* Player Status */}
      {donePlayersCount > 0 && (
        <Card 
          className="mb-4"
          style={{ backgroundColor: colors.secondaryBackgroundColor }}
        >
          <CardContent className="p-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-500" />
            <span style={{ color: colors.hintColor }}>
              {donePlayersCount} player(s) finished
            </span>
          </CardContent>
        </Card>
      )}

      {/* Category Navigation */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrevCategory}
          disabled={currentCategory === 0}
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>
        
        <div className="text-center flex-1">
          <h2 className="text-2xl font-bold">{CATEGORIES[currentCategory]}</h2>
          <p style={{ color: colors.hintColor }}>
            {currentCategory + 1} of 6
          </p>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNextCategory}
          disabled={currentCategory === 5}
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
        {CATEGORIES.map((cat, index) => (
          <button
            key={cat}
            onClick={() => setCategory(index)}
            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
              index === currentCategory 
                ? 'ring-2 ring-offset-2' 
                : ''
            }`}
            style={{
              backgroundColor: answers[index] 
                ? colors.buttonColor 
                : colors.secondaryBackgroundColor,
              color: answers[index] 
                ? colors.buttonTextColor 
                : colors.textColor,
              ringColor: colors.buttonColor,
            }}
          >
            {answers[index] ? <Check className="w-5 h-5" /> : index + 1}
          </button>
        ))}
      </div>

      {/* Input Field */}
      <Card 
        className="mb-4"
        style={{ backgroundColor: colors.secondaryBackgroundColor }}
      >
        <CardContent className="p-4">
          <Input
            placeholder={`Enter ${CATEGORIES[currentCategory]} starting with ${letter}`}
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            className="text-lg h-14"
            disabled={isPlayerDone}
          />
          <Button
            className="w-full mt-3"
            onClick={handleSaveAnswer}
            disabled={!inputValue.trim() || isPlayerDone}
            style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
          >
            Save Answer
          </Button>
        </CardContent>
      </Card>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span style={{ color: colors.hintColor }}>Progress</span>
          <span>{filledCount}/6 categories</span>
        </div>
        <Progress value={progressPercent} className="h-2" />
      </div>

      {/* I'm Done Button */}
      {filledCount === 6 && !isPlayerDone && (
        <Button
          className="w-full h-14 text-lg"
          style={{ backgroundColor: '#10b981', color: 'white' }}
          onClick={handleImDone}
        >
          <Check className="w-5 h-5 mr-2" />
          I'm Done!
        </Button>
      )}

      {isPlayerDone && (
        <Card 
          className="text-center"
          style={{ backgroundColor: colors.buttonColor }}
        >
          <CardContent className="p-4">
            <p className="text-white font-medium">
              Waiting for other players...
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
