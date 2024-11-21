import { atom } from 'jotai';

type TPageUrlSlugs = {
	[key: string]: string;
} | null;

export const pageUrlSlugsAtom = atom<TPageUrlSlugs>(null);
