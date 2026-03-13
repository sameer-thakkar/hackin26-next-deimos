import {
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT,
} from 'Containers/common/entertainmentCollectionPage/constants';

import type { TPlatformConfig } from './types';

export const getPlatformConfig = (isMobile: boolean): TPlatformConfig => {
	const platform = isMobile ? 'mweb' : 'dweb';
	return {
		defaultLimit:
			ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT[platform],
		cardsToFetch:
			ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH[
				platform
			],
	};
};
