import type { TSectionMetadata } from 'Services/collections/fetchCollectionSectionsMetadata';

export type TChildCollectionSectionProps = {
	collectionId: string;
	sectionMetadata: TSectionMetadata;
	isMobile?: boolean;
	lang: string;
	rank: number;
};

export type TChildCollectionSectionSkeletonProps = {
	isMobile?: boolean;
	showTitle?: boolean;
};
