import type { ImageSource } from 'expo-image';

/**
 * Static bundled paper-craft companion portraits (512x512 JPEG, ~263 KB total)
 * and transparent cutout sprites for 60fps search-bar strolling (224x224 PNG, ~771 KB total).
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
  'christmas-penguin': require('../../assets/companions/christmas-penguin.jpg'),
  'christmas-snowman': require('../../assets/companions/christmas-snowman.jpg'),
  'christmas-reindeer': require('../../assets/companions/christmas-reindeer.jpg'),
  'secret-dragon': require('../../assets/companions/secret-dragon.jpg'),
};

export const COMPANION_SPRITES: Record<string, ImageSource> = {
  'paper-kitten': require('../../assets/companions/sprites/paper-kitten.png'),
  'paper-crane': require('../../assets/companions/sprites/paper-crane.png'),
  'paper-duck': require('../../assets/companions/sprites/paper-duck.png'),
  'paper-squirrel': require('../../assets/companions/sprites/paper-squirrel.png'),
  'paper-bear': require('../../assets/companions/sprites/paper-bear.png'),
  'paper-rabbit': require('../../assets/companions/sprites/paper-rabbit.png'),
  'coffee-shiba': require('../../assets/companions/sprites/coffee-shiba.png'),
  'glasses-fox': require('../../assets/companions/sprites/glasses-fox.png'),
  'matcha-frog': require('../../assets/companions/sprites/matcha-frog.png'),
  'lantern-hedgehog': require('../../assets/companions/sprites/lantern-hedgehog.png'),
  'gold-owl': require('../../assets/companions/sprites/gold-owl.png'),
  'gold-deer': require('../../assets/companions/sprites/gold-deer.png'),
  'christmas-penguin': require('../../assets/companions/sprites/christmas-penguin.png'),
  'christmas-snowman': require('../../assets/companions/sprites/christmas-snowman.png'),
  'christmas-reindeer': require('../../assets/companions/sprites/christmas-reindeer.png'),
  'secret-dragon': require('../../assets/companions/sprites/secret-dragon.png'),
};
