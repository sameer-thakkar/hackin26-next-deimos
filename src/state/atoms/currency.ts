import type { TCurrency } from 'app/src/api/currency';
import { atom } from 'jotai';

export const currencyAtom = atom<TCurrency | null>(null);
