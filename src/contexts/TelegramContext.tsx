'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import WebApp from '@twa-dev/sdk';
import { TelegramUser } from '@/types/game';

interface TelegramContextType {
  user: TelegramUser | null;
  isReady: boolean;
  themeParams: typeof WebApp.themeParams;
  colorScheme: 'light' | 'dark';
  initData: string;
  queryId: string | null;
  startParam: string | null;
  platform: string;
  version: string;
  isExpanded: boolean;
  expand: () => void;
  close: () => void;
  showPopup: (params: { title?: string; message: string; buttons?: any[] }) => Promise<string>;
  showAlert: (message: string) => Promise<void>;
  showConfirm: (message: string) => Promise<boolean>;
  haptic: typeof WebApp.HapticFeedback;
  mainButton: typeof WebApp.MainButton;
  backButton: typeof WebApp.BackButton;
}

const TelegramContext = createContext<TelegramContextType | null>(null);

export function TelegramProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialize Telegram WebApp
    WebApp.ready();
    WebApp.expand();

    // Get user info
    const initDataUnsafe = WebApp.initDataUnsafe;
    
    const telegramUser = initDataUnsafe?.user ? {
      id: initDataUnsafe.user.id,
      first_name: initDataUnsafe.user.first_name || 'Player',
      last_name: initDataUnsafe.user.last_name,
      username: initDataUnsafe.user.username,
      language_code: initDataUnsafe.user.language_code,
      photo_url: initDataUnsafe.user.photo_url,
    } : {
      // Fallback for development/testing
      id: Math.floor(Math.random() * 1000000) + 1000000,
      first_name: 'Player',
      username: `player_${Math.floor(Math.random() * 1000)}`,
      language_code: 'en',
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(telegramUser);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsReady(true);

    // Set up theme change listener
    WebApp.onEvent('themeChanged', () => {
      // Force re-render when theme changes
      document.documentElement.setAttribute('data-theme', WebApp.colorScheme);
    });
  }, []);

  const expand = useCallback(() => {
    WebApp.expand();
  }, []);

  const close = useCallback(() => {
    WebApp.close();
  }, []);

  const showPopup = useCallback((params: { title?: string; message: string; buttons?: any[] }) => {
    return new Promise<string>((resolve, reject) => {
      WebApp.showPopup(params, (buttonId) => {
        if (buttonId) {
          resolve(buttonId);
        } else {
          reject(new Error('Popup closed'));
        }
      });
    });
  }, []);

  const showAlert = useCallback((message: string) => {
    return new Promise<void>((resolve) => {
      WebApp.showAlert(message, resolve);
    });
  }, []);

  const showConfirm = useCallback((message: string) => {
    return new Promise<boolean>((resolve) => {
      WebApp.showConfirm(message, resolve);
    });
  }, []);

  const value: TelegramContextType = {
    user,
    isReady,
    themeParams: WebApp.themeParams,
    colorScheme: WebApp.colorScheme as 'light' | 'dark',
    initData: WebApp.initData,
    queryId: WebApp.initDataUnsafe?.query_id || null,
    startParam: WebApp.initDataUnsafe?.start_param || null,
    platform: WebApp.platform,
    version: WebApp.version,
    isExpanded: WebApp.isExpanded,
    expand,
    close,
    showPopup,
    showAlert,
    showConfirm,
    haptic: WebApp.HapticFeedback,
    mainButton: WebApp.MainButton,
    backButton: WebApp.BackButton,
  };

  return (
    <TelegramContext.Provider value={value}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegram() {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error('useTelegram must be used within a TelegramProvider');
  }
  return context;
}

// Hook for theme colors
export function useThemeColors() {
  const { themeParams, colorScheme } = useTelegram();
  
  return {
    backgroundColor: themeParams.bg_color || (colorScheme === 'dark' ? '#1c1c1e' : '#ffffff'),
    textColor: themeParams.text_color || (colorScheme === 'dark' ? '#ffffff' : '#000000'),
    hintColor: themeParams.hint_color || (colorScheme === 'dark' ? '#8e8e93' : '#8e8e93'),
    linkColor: themeParams.link_color || '#007aff',
    buttonColor: themeParams.button_color || '#007aff',
    buttonTextColor: themeParams.button_text_color || '#ffffff',
    secondaryBackgroundColor: themeParams.secondary_bg_color || (colorScheme === 'dark' ? '#2c2c2e' : '#f2f2f7'),
    accentColor: themeParams.accent_text_color || '#007aff',
    destructiveColor: themeParams.destructive_text_color || '#ff3b30',
    colorScheme,
  };
}
