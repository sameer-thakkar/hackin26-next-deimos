import type { TCollection } from 'Zustand/entityTypes/collection';

export type TProps = {
	sectionTitle: string;
	onScrollIntoView: () => void;
};

/** Strings for collection cards; built in the component with `useIntlAdapter` (utils stay hook-free). */
export type TCollectionCardCopyLabels = {
	experiencesCardTitle: string;
	seeAll: string;
	bookings: string;
	from: string;
	new: string;
	offPercentage: string;
	cashbackText: string;
};

export type TCollectionCardMapperProps = {
	filteredCollections: TCollection[];
	allCollectionProducts: Record<string, any>;
	cityCode: string;
	lang: string;
	currenciesMap: Record<string, any>;
	collectionCardLabels: TCollectionCardCopyLabels;
};
