import type { MutableRefObject } from 'react';

export type TFunFactsSectionProps = {
	collectionId: string;
	heading: string;
	isMobile?: boolean;
	fetchRef?: MutableRefObject<boolean>;
};
