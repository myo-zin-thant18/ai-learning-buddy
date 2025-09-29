// Language name to ISO 639-1 code mapping - English only
export const languageToCode: Record<string, string> = {
  English: 'en',
};

// ISO code to language name mapping
export const codeToLanguage: Record<string, string> = Object.fromEntries(
  Object.entries(languageToCode).map(([name, code]) => [code, name])
);

// Difficulty levels mapping
export const difficultyLevels = [
  { value: 'A1', label: 'A1 - Beginner' },
  { value: 'A2', label: 'A2 - Elementary' },
  { value: 'B1', label: 'B1 - Intermediate' },
  { value: 'B2', label: 'B2 - Upper Intermediate' },
  { value: 'C1', label: 'C1 - Advanced' },
  { value: 'C2', label: 'C2 - Proficient' },
] as const;
