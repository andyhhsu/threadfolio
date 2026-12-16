import type { ImageSource } from 'expo-image';

/**
 * Static bundled paper-craft companion artworks (512x512 JPEG, ~263 KB total for all 12).
 * Kept separate from src/services/companions.ts so pure Vitest tests run without native image loaders.
 */
export const COMPANION_IMAGES: Record<string, ImageSource> = {
  'paper-kitten': require('../../assets/companions/paper-kitten.jpg'),
  'paper-crane': require('../../assets/companions/paper-crane.jpg'),
  'paper-duck': require('../../assets/companions/paper-duck.jpg'),
  'paper-squirrel': require('../../assets/companions/paper-squirrel.jpg'),
  'paper-bear': require('../../assets/companions/paper-bear.jpg'),
  'paper-rabbit': require('../../assets/companions/paper-rabbit.jpg'),
  'coffee-shiba': require('../../assets/companions/coffee-shiba.jpg'),
  'glasses-fox': require('../../assets/companions/glasses-fox.jpg'),
  'matcha-frog': require('../../assets/companions/matcha-frog.jpg'),
  'lantern-hedgehog': require('../../assets/companions/lantern-hedgehog.jpg'),
  'gold-owl': require('../../assets/companions/gold-owl.jpg'),
  'gold-deer': require('../../assets/companions/gold-deer.jpg'),
};
