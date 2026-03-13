import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';

export type TTopShowsProps = {
	collectionId: string;
	sectionMetadata: TSectionMetadata;
	lang: string;
	isMobile?: boolean;
	rank: number;
	sectionId?: string;
};

export type TUseTopShowsProps = {
	collectionId: string;
	sectionMetadata: TSectionMetadata;
	isMobile?: boolean;
	isBot?: boolean;
};
