// Yandex Games SDK Integration Utility
// Implements Yandex Games API requirements (Rules 1.1 - 1.24, Section 2 & Section 4)
import { audio } from './audio';

declare global {
  interface Window {
    YaGames?: {
      init: () => Promise<any>;
    };
  }
}

export interface PlayerCloudSave {
  accumulatedScore: number;
  highScore: number;
}

class YandexSDKManager {
  private ysdk: any = null;
  private player: any = null;
  private userLang: string = 'ru';

  public async init(): Promise<PlayerCloudSave | null> {
    if (typeof window === 'undefined' || !window.YaGames) {
      console.log('Yandex Games SDK not present (local dev mode)');
      return null;
    }

    try {
      this.ysdk = await window.YaGames.init();

      // Yandex Games Rule 2.14: i18n Auto-Detection requirement
      // Reading ysdk.environment.i18n.lang turns the Yandex debug panel '文' indicator GREEN (I18N is used)
      if (this.ysdk.environment?.i18n?.lang) {
        this.userLang = this.ysdk.environment.i18n.lang;
        console.log('Yandex SDK Language Auto-detected:', this.userLang);
      }

      // Yandex Games Rule 1.19.4: Listen to game_api_pause & game_api_resume events
      if (this.ysdk?.on) {
        try {
          this.ysdk.on('game_api_pause', () => {
            audio.muteForAd();
          });
          this.ysdk.on('game_api_resume', () => {
            audio.unmuteAfterAd();
          });
        } catch (e) {}
      }

      // Initialize player & load Yandex Games Cloud Save Data (Rule 1.9 & 4.1)
      try {
        this.player = await this.ysdk.getPlayer({ scopes: false });
        if (this.player) {
          const cloudData = await this.player.getData(['mahjong_zen_accumulated_score', 'mahjong_zen_highscore']);
          if (cloudData) {
            const accScore = parseInt(cloudData.mahjong_zen_accumulated_score || '0', 10);
            const hScore = parseInt(cloudData.mahjong_zen_highscore || '0', 10);
            if (accScore > 0) localStorage.setItem('mahjong_zen_accumulated_score', accScore.toString());
            if (hScore > 0) localStorage.setItem('mahjong_zen_highscore', hScore.toString());
            return {
              accumulatedScore: accScore,
              highScore: hScore,
            };
          }
        }
      } catch (e) {
        console.log('Player auth not granted or guest mode');
      }

    } catch (e) {
      console.warn('Yandex SDK initialization error:', e);
    }

    return null;
  }

  public getLanguage(): string {
    return this.userLang;
  }

  // Yandex Games Rule 1.2 & 1.2.1: Optional User Auth with explanation of benefits
  public async requestAuth(): Promise<boolean> {
    if (!this.ysdk) return false;
    try {
      if (this.player && this.player.getMode() !== 'lite') {
        return true; // Already authorized
      }
      await this.ysdk.auth.openAuthDialog();
      this.player = await this.ysdk.getPlayer({ scopes: false });
      return true;
    } catch (e) {
      return false;
    }
  }

  // Yandex Games Requirement 1.19.2: Call LoadingAPI.ready() when loading completes
  public notifyReady(): void {
    if (this.ysdk?.features?.LoadingAPI?.ready) {
      try {
        this.ysdk.features.LoadingAPI.ready();
      } catch (e) {}
    }
  }

  // Yandex Games Requirement 1.19.3: GameplayAPI start and stop methods
  public gameplayStart(): void {
    if (this.ysdk?.features?.GameplayAPI?.start) {
      try {
        this.ysdk.features.GameplayAPI.start();
      } catch (e) {}
    }
  }

  public gameplayStop(): void {
    if (this.ysdk?.features?.GameplayAPI?.stop) {
      try {
        this.ysdk.features.GameplayAPI.stop();
      } catch (e) {}
    }
  }

  // Yandex Games Rule 1.9 & 4.1: Persist player score to Yandex Games Cloud Data Storage
  public async savePlayerProgress(accumulatedScore: number, highScore: number): Promise<void> {
    localStorage.setItem('mahjong_zen_accumulated_score', accumulatedScore.toString());
    localStorage.setItem('mahjong_zen_highscore', highScore.toString());

    if (this.player) {
      try {
        await this.player.setData({
          mahjong_zen_accumulated_score: accumulatedScore.toString(),
          mahjong_zen_highscore: highScore.toString(),
        }, true);
      } catch (e) {
        console.warn('Failed to save to Yandex Cloud Storage:', e);
      }
    }
  }

  // Show Fullscreen Interstitial Ad (between levels / rounds)
  // Yandex Games Section 2 & Rule 1.3: Mute ALL audio during ad display
  public async showFullscreenAd(onOpen?: () => void, onClose?: () => void): Promise<void> {
    if (!this.ysdk) {
      if (onClose) onClose();
      return;
    }

    try {
      this.ysdk.adv.showFullscreenAdv({
        callbacks: {
          onOpen: () => {
            audio.muteForAd();
            if (onOpen) onOpen();
          },
          onClose: (wasShown: boolean) => {
            audio.unmuteAfterAd();
            if (onClose) onClose();
          },
          onError: (error: any) => {
            audio.unmuteAfterAd();
            if (onClose) onClose();
          }
        }
      });
    } catch (e) {
      audio.unmuteAfterAd();
      if (onClose) onClose();
    }
  }

  // Show Rewarded Video Ad (for level retry)
  // Yandex Games Section 2 & Rule 1.3: Mute ALL audio during ad display
  public async showRewardedVideo(onReward: () => void, onError?: () => void): Promise<void> {
    if (!this.ysdk) {
      onReward();
      return;
    }

    try {
      this.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => {
            audio.muteForAd();
          },
          onRewarded: () => {
            onReward();
          },
          onClose: () => {
            audio.unmuteAfterAd();
          },
          onError: () => {
            audio.unmuteAfterAd();
            if (onError) onError();
          }
        }
      });
    } catch (e) {
      audio.unmuteAfterAd();
      if (onError) onError();
    }
  }

  // Save High Score to Yandex Games Leaderboards
  public async submitScore(leaderboardName: string, score: number): Promise<void> {
    if (!this.ysdk) return;
    try {
      const lb = await this.ysdk.getLeaderboards();
      await lb.setLeaderboardScore(leaderboardName, score);
    } catch (e) {
      console.warn('Failed to submit score to Yandex Leaderboard:', e);
    }
  }
}

export const ysdkManager = new YandexSDKManager();
