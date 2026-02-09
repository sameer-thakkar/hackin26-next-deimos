import type { TCollectionWithSections } from 'ReduxTypes/collection';

export type TEntertainmentCollectionPageProps = {
	id: string;
	cityCode: string;
	currentCityCode: string;
	query: any;
	collectionBannerMedia: any;
	collectionsInfo: TCollectionWithSections;
	paginationParams: any;
	helmetFunctions: any;
	lang: string;
	onOverrideLazyload: () => void;
	payloadLongFormContent: any;
};
