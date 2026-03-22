'use client';

import React, { useState } from 'react';
import { useTelegram, useThemeColors } from '@/contexts/TelegramContext';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Copy, 
  Play, 
  UserPlus, 
  Crown, 
  LogOut, 
  Settings, 
  Trash2,
  Check,
  X
} from 'lucide-react';

export function Lobby() {
  const { user, showConfirm, showAlert, haptic } = useTelegram();
  const colors = useThemeColors();
  const { 
    game, 
    players, 
    currentPlayer, 
    isAdmin, 
    startGame, 
    leaveGame, 
    updateSettings,
    kickPlayer,
    error 
  } = useGameStore();

  const [showSettings, setShowSettings] = useState(false);
  const [totalRounds, setTotalRounds] = useState(game?.totalRounds || 3);
  const [maxPlayers, setMaxPlayers] = useState(game?.maxPlayers || 6);
  const [letterMode, setLetterMode] = useState<'random' | 'manual'>(game?.letterMode || 'random');
  const [copied, setCopied] = useState(false);
  const [kickDialogOpen, setKickDialogOpen] = useState(false);
  const [playerToKick, setPlayerToKick] = useState<string | null>(null);

  const canStart = players.length >= 3 && players.length <= (game?.maxPlayers || 12);

  const copyCode = async () => {
    if (game?.code) {
      await navigator.clipboard.writeText(game.code);
      setCopied(true);
      haptic.notification('success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleStartGame = async () => {
    if (!canStart) {
      await showAlert(`Need at least 3 players to start. Currently: ${players.length}`);
      return;
    }
    startGame();
  };

  const handleLeaveGame = async () => {
    const confirmed = await showConfirm('Are you sure you want to leave the game?');
    if (confirmed) {
      leaveGame();
    }
  };

  const handleUpdateSettings = () => {
    if (!game) return;
    updateSettings({
      gameCode: game.code,
      adminId: game.adminId,
      totalRounds,
      maxPlayers,
      letterMode,
    });
    setShowSettings(false);
  };

  const handleKickPlayer = async (playerId: string, playerName: string) => {
    const confirmed = await showConfirm(`Remove ${playerName} from the game?`);
    if (confirmed) {
      kickPlayer(playerId);
    }
  };

  if (!game) return null;

  return (
    <div 
      className="min-h-screen p-4 flex flex-col"
      style={{ backgroundColor: colors.backgroundColor, color: colors.textColor }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Game Lobby</h1>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={handleLeaveGame}
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>

      {/* Game Code */}
      <Card 
        className="mb-4"
        style={{ backgroundColor: colors.secondaryBackgroundColor }}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: colors.hintColor }}>Share this code</p>
              <p className="text-3xl font-bold tracking-widest">{game.code}</p>
            </div>
            <Button 
              variant="outline"
              size="lg"
              onClick={copyCode}
              className="h-14"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Player Count */}
      <div className="flex items-center justify-between mb-4">
        <span style={{ color: colors.hintColor }}>Players</span>
        <Badge variant="secondary">
          {players.length} / {game.maxPlayers}
        </Badge>
      </div>

      {/* Players List */}
      <Card 
        className="flex-1 mb-4 overflow-hidden"
        style={{ backgroundColor: colors.secondaryBackgroundColor }}
      >
        <CardContent className="p-0">
          <div className="divide-y" style={{ borderColor: colors.hintColor + '20' }}>
            {players.map((player) => (
              <div 
                key={player.id}
                className="flex items-center justify-between p-3"
              >
                <div className="flex items-center gap-3">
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
                {isAdmin && player.telegramId !== game.adminId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleKickPlayer(player.id, player.firstName)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div 
          className="mb-4 p-3 rounded-lg text-center"
          style={{ backgroundColor: colors.destructiveColor + '20', color: colors.destructiveColor }}
        >
          {error}
        </div>
      )}

      {/* Admin Controls */}
      {isAdmin && (
        <div className="space-y-2 mb-4">
          <Button 
            variant="outline"
            className="w-full"
            onClick={() => setShowSettings(true)}
          >
            <Settings className="w-4 h-4 mr-2" />
            Game Settings
          </Button>
        </div>
      )}

      {/* Start Game Button */}
      <Button 
        className="w-full h-14 text-lg"
        style={{ 
          backgroundColor: canStart ? colors.buttonColor : colors.hintColor,
          color: colors.buttonTextColor 
        }}
        onClick={handleStartGame}
        disabled={!canStart || !isAdmin}
      >
        <Play className="w-5 h-5 mr-2" />
        {isAdmin 
          ? (canStart ? 'Start Game' : `Need ${3 - players.length} more players`)
          : 'Waiting for host...'
        }
      </Button>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Game Settings</DialogTitle>
            <DialogDescription>
              Configure your game lobby settings
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Number of Rounds</Label>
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
              <Label>Maximum Players</Label>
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
              <Label>Letter Selection Mode</Label>
              <Select value={letterMode} onValueChange={(v) => setLetterMode(v as 'random' | 'manual')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="random">Random Selection</SelectItem>
                  <SelectItem value="manual">Manual Rotation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettings(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateSettings}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
