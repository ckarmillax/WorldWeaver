
import { PartCategory, CharacterPart } from '@/features/character/char_app/char_types';

export const PART_CATEGORIES_ORDER: PartCategory[] = [
  PartCategory.BACKGROUND,
  PartCategory.TAIL,
  PartCategory.WING,
  PartCategory.HAIR_BACK,
  PartCategory.BODY_BASE,
  PartCategory.LEG,
  PartCategory.FOOT,
  PartCategory.ARM,
  PartCategory.WAIST,
  PartCategory.CLOTHING_BOTTOM,
  PartCategory.SHOES,
  PartCategory.CLOTHING_TOP,
  PartCategory.ACCESSORY_GENERAL,
  PartCategory.NECK,
  PartCategory.HEAD,
  PartCategory.EAR,
  PartCategory.MOUTH,
  PartCategory.NOSE,
  PartCategory.EYES,
  PartCategory.EYEBROW,
  PartCategory.HORN,
  PartCategory.HAIR_SIDE,
  PartCategory.HAIR_FRONT,
  PartCategory.HAIR_TOP,
  PartCategory.HAIR_AHOGE,
  PartCategory.ACCESSORY_HEAD,
  PartCategory.HAIR_ADDITIONAL,
];

// Simplified z-index strategy based on category order, can be fine-tuned per part
const getZIndexForCategory = (category: PartCategory): number => {
  const baseZIndexes: Record<PartCategory, number> = {
    [PartCategory.BACKGROUND]: 0,
    [PartCategory.TAIL]: 5,
    [PartCategory.WING]: 8,
    [PartCategory.HAIR_BACK]: 9,
    [PartCategory.BODY_BASE]: 10,
    [PartCategory.LEG]: 11,
    [PartCategory.FOOT]: 12,
    [PartCategory.ARM]: 13,
    [PartCategory.WAIST]: 14,
    [PartCategory.CLOTHING_BOTTOM]: 15,
    [PartCategory.SHOES]: 18,
    [PartCategory.CLOTHING_TOP]: 20,
    [PartCategory.ACCESSORY_GENERAL]: 25,
    [PartCategory.NECK]: 29,
    [PartCategory.HEAD]: 30,
    [PartCategory.EAR]: 31,
    [PartCategory.MOUTH]: 32,
    [PartCategory.NOSE]: 33,
    [PartCategory.EYES]: 34,
    [PartCategory.EYEBROW]: 35,
    [PartCategory.HORN]: 36,
    [PartCategory.HAIR_SIDE]: 37,
    [PartCategory.HAIR_FRONT]: 38,
    [PartCategory.HAIR_TOP]: 39,
    [PartCategory.HAIR_AHOGE]: 40,
    [PartCategory.ACCESSORY_HEAD]: 41,
    [PartCategory.HAIR_ADDITIONAL]: 42,
  };
  return baseZIndexes[category] || 5;
};

export const DEFAULT_PARTS: CharacterPart[] = [
  // All previously listed default parts have been removed as per user request.
  // The array is now empty. Users will need to import all parts.
  // If some basic placeholders are desired in the future, they can be added here.
];

export const PREVIEW_WIDTH = 480;
export const PREVIEW_HEIGHT = 800;

export function generateUUID(): string {
  let d = new Date().getTime();
  let d2 = ((typeof performance !== 'undefined') && performance.now && (performance.now() * 1000)) || 0;
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    let r = Math.random() * 16;
    if (d > 0) {
      r = (d + r) % 16 | 0;
      d = Math.floor(d / 16);
    } else {
      r = (d2 + r) % 16 | 0;
      d2 = Math.floor(d2 / 16);
    }
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

export { getZIndexForCategory };
