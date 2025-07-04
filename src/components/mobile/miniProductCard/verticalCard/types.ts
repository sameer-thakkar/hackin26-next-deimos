import type { TProductCardDataV2 } from '../types';

export interface TProps
	extends Omit<TProductCardDataV2, 'descriptors' | 'langauge'> {
	index: number;
	parentIdenfitier?: string;
	cardType?: string;
	collectionRanking?: number;
	trackUserIntent?: () => void;
}
