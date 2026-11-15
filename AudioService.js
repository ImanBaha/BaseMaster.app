import { Audio } from "expo-av"; 
 
let soundObject; 
let currentAudioSource; 
 
export const loadAudio = async (source, loop, volume) => { 
  if (soundObject && currentAudioSource === source) { 
    // If the sound is already loaded and has the same source, do nothing 
    return; 
  } 
 
  if (soundObject) { 
    // Unload the sound if it exists and has a different source 
    await soundObject.unloadAsync(); 
  } 
 
  soundObject = new Audio.Sound(); 
 
  try { 
    await soundObject.loadAsync(source, { 
      shouldPlay: true, 
      isLooping: loop, 
      volume: volume, 
    }); 
    currentAudioSource = source; 
  } catch (error) { 
    console.error("Error loading audio:", error.message); 
  } 
};