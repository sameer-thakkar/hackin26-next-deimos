import type { TCollectionType } from 'Zustand/entityTypes/collection';

export type TCollectionBasicInfo = {
	id: number;
	name: string;
	type: TCollectionType;
	primaryCityCode: string;
	secondaryCities: string[];
	useOldDesign: boolean;
	urlSlugs: Record<string, string>;
	supportedLanguages: string[];
	apiError?: {
		statusCode: number;
	};
};
