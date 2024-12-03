import type { TDomainConfig } from 'app/src/api/domain';
import { atom } from 'jotai';

export const domainAtom = atom<TDomainConfig | null>(null);
