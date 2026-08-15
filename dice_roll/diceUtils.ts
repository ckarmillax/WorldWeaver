// dice_roll/diceUtils.ts

export type DieType = `d${number}` | 'df' | 'd10v Blood' | 'd10v Shadow';

export const DICE_TYPES: DieType[] = [
  'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd10', 
  'd10v Blood', 'd10v Shadow', // VTM Dice
  'd12', 
  'd14', 'd16', 'd20', 'd24', 'd30', 'd40', 'd50', 'd60', 
  'd70', 'd80', 'd90', 'd100', 'd200', 'd300', 'd400', 'd500', 
  'd600', 'd700', 'd800', 'd900', 'd1000', 'df'
];

/**
 * Checks if a die type is for the Vampire: The Masquerade system.
 * @param dieType The type of die.
 * @returns True if it's a VTM die.
 */
export const isVampireDie = (dieType: DieType): boolean => {
    return dieType === 'd10v Blood' || dieType === 'd10v Shadow';
}

/**
 * Rolls a single die of a given type.
 * @param dieType The type of die to roll (e.g., 'd6', 'd20', 'df').
 * @returns The result of the roll. For a standard die, it's a number. For a Fudge/Fate die ('df'), it's a number: -1, 0, or 1.
 */
export const rollDie = (dieType: DieType): number => {
  if (dieType === 'df') {
    // Fudge/Fate dice have 2 '-', 2 ' ', and 2 '+' sides.
    // We can simulate this by rolling a d3 and subtracting 2.
    // Result: 1-2=-1, 2-2=0, 3-2=1
    return Math.floor(Math.random() * 3) - 1;
  }
  
  if (isVampireDie(dieType)) {
      return Math.floor(Math.random() * 10) + 1;
  }

  const sides = parseInt(dieType.substring(1), 10);
  if (isNaN(sides) || sides < 1) {
    return 1; // Return 1 for invalid die types
  }

  return Math.floor(Math.random() * sides) + 1;
};

/**
 * Generates a unique ID for new dice in the tray.
 */
export const generateUniqueId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};