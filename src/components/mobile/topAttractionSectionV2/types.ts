import type { TCollection } from 'Zustand/entityTypes/collection';

export type TProps = {
	sectionTitle: string;
	onScrollIntoView: () => void;
};

export type TCollectionCardMapperProps = {
	filteredCollections: TCollection[];
	allCollectionProducts: Record<string, any>;
	cityCode: string;
	lang: string;
	currenciesMap: Record<string, any>;
};
