import type { TCity } from 'app/src/api/city';
import { atom } from 'jotai';

export const cityAtom = atom<TCity | null>(null);
