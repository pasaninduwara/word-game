'use client';

import React, { useState } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus, LogIn, Settings } from 'lucide-react';

interface HomeScreenProps {
  onShowSettings: () => void;
}

export function HomeScreen({ onShowSettings }: HomeScreenProps) {
  const { user } = useTelegram();
  const colors = useThemeColors();
  const { createGame, joinGame, error, isConnected, connect } = useGameStore();
  
  const [joinCode, setJoinCode] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [totalRounds, setTotalRounds] = useState(3);
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [letterMode, setLetterMode] = useState<'random' | 'manual'>('random');

  React.useEffect(() => {
    if (!isConnected) {
      connect();
    }
  }, [isConnected, connect]);

  const handleCreateGame = () => {
    if (!user) return;
    createGame({
      telegramId: user.id.toString(),
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      photoUrl: user.photo_url,
      totalRounds,
      maxPlayers,
      letterMode,
    });
  };

  const handleJoinGame = () => {
    if (!user || !joinCode.trim()) return;
    joinGame({
      code: joinCode.trim().toUpperCase(),
      telegramId: user.id.toString(),
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      photoUrl: user.photo_url,
    });
  };

  return (
    <div 
      className="min-h-screen p-4 flex flex-col"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full gap-6">
        {/* Logo and Title */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold" style={{ color: colors.accentColor }}>
            වචන ක්‍රීඩාව
          </h1>
          <p className="text-lg" style={{ color: colors.hintColor }}>
            Word Game with Friends
          </p>
        </div>

        {/* User Info */}
        <Card 
          className="w-full"
          style={{ backgroundColor: colors.secondaryBackgroundColor }}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
                style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
              >
                {user?.first_name?.charAt(0) || '?'}
              </div>
              <div>
                <p className="font-semibold">{user?.first_name} {user?.last_name}</p>
                <p className="text-sm" style={{ color: colors.hintColor }}>
                  @{user?.username || 'player'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div 
            className="w-full p-3 rounded-lg text-center"
            style={{ backgroundColor: colors.destructiveColor + '20', color: colors.destructiveColor }}
          >
            {error}
          </div>
        )}

        {/* Create Game Form */}
        {showCreateForm ? (
          <Card 
            className="w-full"
            style={{ backgroundColor: colors.secondaryBackgroundColor }}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create New Game
              </CardTitle>
              <CardDescription>
                Set up your game lobby
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Rounds (1-10)</Label>
                <Select value={totalRounds.toString()} onValueChange={(v) => setTotalRounds(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                      <SelectItem key={n} value={n.toString()}>{n} Rounds</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Max Players (3-12)</Label>
                <Select value={maxPlayers.toString()} onValueChange={(v) => setMaxPlayers(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[3,4,5,6,7,8,9,10,11,12].map(n => (
                      <SelectItem key={n} value={n.toString()}>{n} Players</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Letter Selection</Label>
                <Select value={letterMode} onValueChange={(v) => setLetterMode(v as 'random' | 'manual')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="random">Random</SelectItem>
                    <SelectItem value="manual">Manual Rotation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
                  onClick={handleCreateGame}
                  disabled={!isConnected}
                >
                  Create
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Action Buttons */}
            <Button 
              className="w-full h-14 text-lg"
              style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
              onClick={() => setShowCreateForm(true)}
              disabled={!isConnected}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New Game
            </Button>

            <div className="w-full flex items-center gap-2">
              <div className="flex-1 h-px" style={{ backgroundColor: colors.hintColor }} />
              <span style={{ color: colors.hintColor }}>OR</span>
              <div className="flex-1 h-px" style={{ backgroundColor: colors.hintColor }} />
            </div>

            {/* Join Game */}
            <Card 
              className="w-full"
              style={{ backgroundColor: colors.secondaryBackgroundColor }}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogIn className="w-5 h-5" />
                  Join Game
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Enter 6-character code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="text-center text-xl tracking-widest uppercase"
                />
                <Button 
                  className="w-full"
                  style={{ backgroundColor: colors.buttonColor, color: colors.buttonTextColor }}
                  onClick={handleJoinGame}
                  disabled={!isConnected || joinCode.length !== 6}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Join Game
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* Connection Status */}
        <div className="flex items-center gap-2 text-sm" style={{ color: colors.hintColor }}>
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          {isConnected ? 'Connected' : 'Connecting...'}
        </div>
      </div>
    </div>
  );
}
