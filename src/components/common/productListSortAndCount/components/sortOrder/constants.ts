import {
	SORT_MODE_KEY,
	SORT_ORDER_KEY,
	SORT_TYPE_MODES,
} from 'Constants/constants';

import type { TSortOrderMode } from './types';

// Central list of available sort modes
export const AVAILABLE_SORT_MODES: Record<string, TSortOrderMode> = {
	RECOMMENDED: {
		key: SORT_MODE_KEY.RECOMMENDED,
		label: 'CP_PICKED_FOR_YOU',
		type: SORT_TYPE_MODES.RECOMMENDED,
		order: null,
	},
	POPULARITY: {
		key: SORT_MODE_KEY.POPULARITY,
		label: 'CP_SORT_POPULARITY',
		type: SORT_TYPE_MODES.POPULARITY,
		order: SORT_ORDER_KEY.DESC,
	},
	PRICE_LOW_TO_HIGH: {
		key: SORT_MODE_KEY.PRICE_LOW_TO_HIGH,
		label: 'CP_PRICE_LOW_HIGH',
		type: SORT_TYPE_MODES.PRICE,
		order: SORT_ORDER_KEY.ASC,
	},
	PRICE_HIGH_TO_LOW: {
		key: SORT_MODE_KEY.PRICE_HIGH_TO_LOW,
		label: 'CP_PRICE_HIGH_LOW',
		type: SORT_TYPE_MODES.PRICE,
		order: SORT_ORDER_KEY.DESC,
	},
};
