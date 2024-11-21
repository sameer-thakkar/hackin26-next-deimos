import type { TLanguage } from 'app/src/api/language';
import { atom } from 'jotai';

export const languageAtom = atom<TLanguage | null>(null);
