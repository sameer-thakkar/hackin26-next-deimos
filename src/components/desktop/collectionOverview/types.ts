import type { TPersonaTag } from 'Containers/common/aboutPoiSection/types';
import type { THighlightObj } from 'Containers/common/lfcHighlightsSection/types';

import type { TPOIObj } from 'ReduxTypes/generics';

export type TCollectionOverview = {
	poiInfo: TPOIObj;
	personaAffinityTags?: TPersonaTag[];
	highlights: THighlightObj[];
	showModal?: boolean;
	handleClose?: () => void;
};
