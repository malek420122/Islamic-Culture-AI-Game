import ar from '../../i18n/locales/ar.json';
import fr from '../../i18n/locales/fr.json';
import en from '../../i18n/locales/en.json';

function getAllKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...getAllKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

describe('i18n Translations', () => {
  const arKeys = getAllKeys(ar);
  const frKeys = getAllKeys(fr);
  const enKeys = getAllKeys(en);

  it('should have the same keys in all locale files', () => {
    expect(arKeys).toEqual(frKeys);
    expect(frKeys).toEqual(enKeys);
  });

  it('should have all required top-level sections', () => {
    const requiredSections = ['common', 'game', 'categories', 'levels', 'difficulty'];
    for (const section of requiredSections) {
      expect(Object.keys(ar)).toContain(section);
      expect(Object.keys(fr)).toContain(section);
      expect(Object.keys(en)).toContain(section);
    }
  });

  it('should have non-empty values for all keys', () => {
    const checkValues = (
      obj: Record<string, unknown>,
      lang: string,
      prefix = ''
    ): void => {
      for (const key of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];
        if (typeof value === 'object' && value !== null) {
          checkValues(value as Record<string, unknown>, lang, fullKey);
        } else {
          expect(value).toBeTruthy();
        }
      }
    };

    checkValues(ar, 'ar');
    checkValues(fr, 'fr');
    checkValues(en, 'en');
  });

  it('should have the correct number of categories', () => {
    expect(Object.keys(ar.categories)).toHaveLength(5);
    expect(Object.keys(fr.categories)).toHaveLength(5);
    expect(Object.keys(en.categories)).toHaveLength(5);
  });

  it('should have the correct number of difficulty levels', () => {
    expect(Object.keys(ar.difficulty)).toHaveLength(4);
    expect(Object.keys(fr.difficulty)).toHaveLength(4);
    expect(Object.keys(en.difficulty)).toHaveLength(4);
  });

  it('should have the correct number of player levels', () => {
    expect(Object.keys(ar.levels)).toHaveLength(4);
    expect(Object.keys(fr.levels)).toHaveLength(4);
    expect(Object.keys(en.levels)).toHaveLength(4);
  });
});
