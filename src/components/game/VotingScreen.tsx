'use client';

import React, { useState, useEffect } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CATEGORIES } from '@/types/game';
import { db } from '@/lib/db';
import { Check, X, ChevronRight, AlertCircle } from 'lucide-react';

interface VotingAnswer {
  id: string;
  playerId: string;
  word: string;
  player?: {
    firstName: string;
    lastName?: string;
    photoUrl?: string;
    telegramId: string;
  };
  isDuplicate?: boolean;
  myVote?: boolean | null;
}

export function VotingScreen() {
  const { haptic, showConfirm } = useTelegram();
  const colors = useThemeColors();
  const { 
    game, 
    currentCategory, 
    currentPlayer,
    isAdmin,
    vote, 
    nextCategory,
    calculateScores,
    socket
  } = useGameStore();

  const [answers, setAnswers] = useState<VotingAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [votes, setVotes] = useState<Record<string, boolean>>({});

  // Fetch answers for current category
  useEffect(() => {
    const fetchAnswers = async () => {
      if (!game || !socket) return;
      
      // We'll need to fetch from our backend API
      try {
        const response = await fetch(`/api/game/answers?XTransformPort=3003&gameCode=${game.code}&categoryIndex=${currentCategory}`);
        if (response.ok) {
          const data = await response.json();
          setAnswers(data.answers || []);
        }
      } catch (error) {
        console.error('Error fetching answers:', error);
      }
      setLoading(false);
    };

    fetchAnswers();
  }, [game, currentCategory, socket]);

  // Listen for vote updates
  useEffect(() => {
    if (!socket) return;

    socket.on('vote_cast', (data: { answerId: string; isValid: boolean }) => {
      setVotes(prev => ({
        ...prev,
        [data.answerId]: data.isValid
      }));
    });

    return () => {
      socket.off('vote_cast');
    };
  }, [socket]);

  const handleVote = async (answerId: string, isValid: boolean) => {
    vote(answerId, isValid);
    setVotes(prev => ({
      ...prev,
      [answerId]: isValid
    }));
    haptic.impact('light');
  };

  const handleNextCategory = async () => {
    if (!isAdmin) return;
    
    if (currentCategory === 5) {
      // Last category - calculate scores
      calculateScores();
    } else {
      const confirmed = await showConfirm('Move to next category?');
      if (confirmed) {
        nextCategory();
      }
    }
  };

  // Detect duplicates
  const duplicateWords = new Set<string>();
  const wordCounts: Record<string, number> = {};
  answers.forEach(a => {
    const lowerWord = a.word.toLowerCase().trim();
    wordCounts[lowerWord] = (wordCounts[lowerWord] || 0) + 1;
  });
  Object.entries(wordCounts).forEach(([word, count]) => {
    if (count > 1) duplicateWords.add(word);
  });

  if (!game) return null;

  const isLastCategory = currentCategory === 5;

  return (
    <div 
      className="min-h-screen p-4 flex flex-col"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <Badge variant="outline" className="mb-2">
          Voting Phase
        </Badge>
        <h1 className="text-2xl font-bold">{CATEGORIES[currentCategory]}</h1>
        <p style={{ color: colors.hintColor }}>
          Vote on each answer: Valid (✓) or Invalid (✗)
        </p>
      </div>

      {/* Duplicate Warning */}
      {duplicateWords.size > 0 && (
        <Card 
          className="mb-4"
          style={{ backgroundColor: '#f59e0b20' }}
        >
          <CardContent className="p-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <span className="text-yellow-700">
              Duplicate words will score 5 points (highlighted in yellow)
            </span>
          </CardContent>
        </Card>
      )}

      {/* Answers List */}
      <div className="flex-1 space-y-3">
        {loading ? (
          <div className="text-center py-8" style={{ color: colors.hintColor }}>
            Loading answers...
          </div>
        ) : answers.length === 0 ? (
          <div className="text-center py-8" style={{ color: colors.hintColor }}>
            No answers submitted for this category
          </div>
        ) : (
          answers.map((answer) => {
            const isDuplicate = duplicateWords.has(answer.word.toLowerCase().trim());
            const myVote = votes[answer.id] ?? answer.myVote;
            const isMyAnswer = answer.playerId === currentPlayer?.id;

            return (
              <Card 
                key={answer.id}
                className={isDuplicate ? 'border-yellow-400 border-2' : ''}
                style={{ 
                  backgroundColor: colors.secondaryBackgroundColor,
                  borderColor: isDuplicate ? '#f59e0b' : undefined
                }}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    {/* Player Info */}
                    <div className="flex items-center gap-3">
                      <Avatar>
                        {answer.player?.photoUrl ? (
                          <AvatarImage src={answer.player.photoUrl} />
                        ) : null}
                        <AvatarFallback 
                          style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
                        >
                          {answer.player?.firstName?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{answer.player?.firstName}</span>
                          {isMyAnswer && (
                            <Badge variant="secondary" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div 
                          className="text-xl font-bold mt-1"
                          style={{ color: isDuplicate ? '#f59e0b' : colors.textColor }}
                        >
                          {answer.word}
                          {isDuplicate && (
                            <Badge variant="outline" className="ml-2 text-yellow-600 border-yellow-400">
                              Duplicate
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Vote Buttons */}
                    {!isMyAnswer && (
                      <div className="flex gap-2">
                        <Button
                          variant={myVote === true ? 'default' : 'outline'}
                          size="icon"
                          className={`w-12 h-12 ${myVote === true ? 'bg-green-500 hover:bg-green-600' : ''}`}
                          onClick={() => handleVote(answer.id, true)}
                        >
                          <Check className="w-6 h-6" />
                        </Button>
                        <Button
                          variant={myVote === false ? 'default' : 'outline'}
                          size="icon"
                          className={`w-12 h-12 ${myVote === false ? 'bg-red-500 hover:bg-red-600' : ''}`}
                          onClick={() => handleVote(answer.id, false)}
                        >
                          <X className="w-6 h-6" />
                        </Button>
                      </div>
                    )}

                    {isMyAnswer && (
                      <Badge variant="secondary">
                        Your answer
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Next Category Button (Admin Only) */}
      {isAdmin && (
        <Button
          className="w-full h-14 mt-4"
          style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
          onClick={handleNextCategory}
        >
          {isLastCategory ? 'Calculate Scores' : 'Next Category'}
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
