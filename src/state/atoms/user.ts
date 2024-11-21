import type { TUser } from 'app/src/api/user';
import { atom } from 'jotai';

export const userAtom = atom<TUser | null>(null);
