/**
 * Dimension Conversion Utility
 * Converts product dimensions from decimal feet to feet-inches and millimeters
 */

export interface ConvertedDimensions {
    ftIn: string;  // e.g., "3' 6\" x 1' 0\" x 2' 6\""
    mm: string;    // e.g., "1067 x 305 x 762 mm"
}

/**
 * Convert dimensions from decimal feet format (LxBxH) to feet-inches and millimeters
 * @param input - Dimension string in format "3.5x1x2.5" (decimal feet)
 * @returns Object with ftIn and mm formatted strings
 * 
 * @example
 * convertDimensions("3.5x1x2.5")
 * // Returns: { ftIn: "3' 6\" x 1' 0\" x 2' 6\"", mm: "1067 x 305 x 762 mm" }
 */
export function convertDimensions(input: string): ConvertedDimensions {
    // Handle empty or invalid input
    if (!input || typeof input !== 'string' || !input.includes('x')) {
        return { ftIn: '', mm: '' };
    }

    // Parse the input (e.g., "3.5x1x2.5")
    const parts = input.split('x').map(p => parseFloat(p.trim()));

    // Validate: must have 1, 2 or 3 parts (L, LxB or LxBxH) and all must be numbers
    if ((parts.length < 1 || parts.length > 3) || parts.some(isNaN)) {
        console.warn(`Invalid dimension format: "${input}". Expected format: "L", "LxB" or "LxBxH" (e.g., "3.5", "3.5x1", "3.5x1x2.5")`);
        return { ftIn: '', mm: '' };
    }

    // Convert each dimension
    const ftIn = parts.map(feetToFeetInches).join(' x ');
    const mm = parts.map(feetToMm).join(' x ') + ' mm';

    return { ftIn, mm };
}

/**
 * Convert decimal feet to feet and inches format
 * @param feet - Decimal feet value (e.g., 3.5)
 * @returns Formatted string (e.g., "3' 6\"")
 * 
 * @example
 * feetToFeetInches(3.5) // Returns: "3' 6\""
 * feetToFeetInches(1.0) // Returns: "1' 0\""
 */
function feetToFeetInches(feet: number): string {
    const ft = Math.floor(feet);
    const inches = Math.round((feet - ft) * 12);
    return `${ft}' ${inches}"`;
}

/**
 * Convert feet to millimeters (rounded to nearest integer)
 * @param feet - Feet value
 * @returns Millimeters (rounded)
 * 
 * @example
 * feetToMm(3.5) // Returns: 1067
 * feetToMm(1.0) // Returns: 305
 */
function feetToMm(feet: number): number {
    return Math.round(feet * 304.8);
}
