import * as Asset from "expo-asset";

const audioAssets = [
  require("../../assets/audio/Whispers of the Serene Forest.mp3"),
  require("../../assets/audio/Whispers Beneath the Moonlight.mp3"),
  // Add future files here
];

export async function preloadAllAudio() {
  try {
    console.log("Preloading audio assets...");
    await Asset.loadAsync(audioAssets);
    console.log("All audio assets preloaded successfully.");
  } catch (error) {
    console.error("Audio preloading failed:", error);
  }
}
