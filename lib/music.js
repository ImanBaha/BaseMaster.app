import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

// Background music (the original BaseMaster theme song). One looping player for the
// whole app; Settings turns it on or off, and App.js pauses it when the app goes to
// the background.
let player = null;

export async function startMusic(volume = 0.4) {
  try {
    if (!player) {
      await setAudioModeAsync({ playsInSilentMode: false }).catch(() => {});
      player = createAudioPlayer(require('../assets/BsSong.mp3'));
      player.loop = true;
    }
    player.volume = volume;
    player.play();
  } catch (error) {
    console.log('Music unavailable:', error?.message);
  }
}

export function pauseMusic() {
  try {
    player?.pause();
  } catch {}
}

export function stopMusic() {
  try {
    player?.remove();
  } catch {}
  player = null;
}
