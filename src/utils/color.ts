/**
 * Generates a consistent, vibrant hex color based on a string input (e.g., a user ID).
 * This ensures that a user always has the same color for their placeholder avatar.
 * @param str The input string to hash.
 * @returns A 6-digit hex color code (without the '#').
 */
export const generateColorFromString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Generate a color with good saturation and lightness for readability
  const hue = hash % 360;
  const saturation = 70; // Vibrant but not overly so
  const lightness = 45;  // Dark enough for white text to be readable

  // Convert HSL to RGB, then to Hex
  const l = lightness / 100;
  const a = (saturation * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };

  return `${f(0)}${f(8)}${f(4)}`;
};
