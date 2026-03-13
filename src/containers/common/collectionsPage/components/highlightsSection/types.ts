import type { MutableRefObject } from 'react';

export type THighlightsSectionProps = {
	collectionId: string;
	heading: string;
	isMobile?: boolean;
	fetchRef?: MutableRefObject<boolean>;
};
