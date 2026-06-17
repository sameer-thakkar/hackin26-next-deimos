import type { TLanguageCode } from '@headout/aqua';

import type { TProductCardTrackingContext } from 'Containers/common/collectionsPage/components/productCardsSection/types';

export type TProductDetailsSwipeSheetProps = {
	/** Product ID to fetch from Zustand store */
	productId: number | null;
	/** Language code for localization */
	lang: TLanguageCode;
	/** Controlled open state of the swipesheet */
	open: boolean;
	/** Callback to set the open state */
	setOpen: (open: boolean) => void;
	/** Tracking context from the source product card click */
	trackingContext?: TProductCardTrackingContext;
};
