import type { MutableRefObject } from 'react';

export type TProTipsSectionProps = {
	collectionId: string;
	heading: string;
	isMobile?: boolean;
	fetchRef?: MutableRefObject<boolean>;
};
