import { Map, OrderedMap, Record } from 'immutable';

// ------------------------------
// Sort Order Models
// ------------------------------

export enum SORT_ORDER_KEY {
	ASC = 'ASC',
	DESC = 'DESC',
}

export class SortOrder extends Record({
	key: null,
	urlParamValue: null,
}) {
	public key: SORT_ORDER_KEY;
	public urlParamValue: string;

	constructor(props) {
		super(props);
	}
}

export const SORT_ORDER = Map({
	ASC: new SortOrder({
		key: SORT_ORDER_KEY.ASC,
		urlParamValue: 'ASC',
	}),
	DESC: new SortOrder({
		key: SORT_ORDER_KEY.DESC,
		urlParamValue: 'DESC',
	}),
});

// ------------------------------
// Sort Type Models
// ------------------------------

export enum SORT_TYPE_KEY {
	RECOMMENDED = 'RECOMMENDED',
	POPULARITY = 'POPULARITY',
	PRICE = 'PRICE',
}

export class SortType extends Record({
	key: null,
	urlParamValue: null,
	defaultOrder: null,
}) {
	public key: SORT_TYPE_KEY;
	public urlParamValue: string;
	public defaultOrder: SortOrder;

	constructor(props) {
		super(props);
	}
}

export const SORT_TYPE = Map({
	RECOMMENDED: new SortType({
		key: SORT_TYPE_KEY.RECOMMENDED,
		urlParamValue: null,
		// Although RECOMMENDED does not require a SORT_ORDER. It still correlated to ASC internally.
		// If we specify DESC, the order comes out to be diff.
		defaultOrder: SORT_ORDER.get(SORT_ORDER_KEY.ASC),
	}),
	POPULARITY: new SortType({
		key: SORT_TYPE_KEY.POPULARITY,
		urlParamValue: 'POPULARITY',
		defaultOrder: SORT_ORDER.get(SORT_ORDER_KEY.DESC),
	}),
	PRICE: new SortType({
		key: SORT_TYPE_KEY.PRICE,
		urlParamValue: 'PRICE',
		defaultOrder: SORT_ORDER.get(SORT_ORDER_KEY.ASC),
	}),
});

// ------------------------------
// Sort Mode Models
// ------------------------------

export enum SORT_MODE_KEY {
	RECOMMENDED = 'RECOMMENDED',
	POPULARITY = 'POPULARITY',
	PRICE_LOW_TO_HIGH = 'PRICE_LOW_TO_HIGH',
	PRICE_HIGH_TO_LOW = 'PRICE_HIGH_TO_LOW',
}

export class SortMode extends Record({
	key: null,
	label: null,
	type: null,
	order: null,
}) {
	public key: SORT_MODE_KEY;
	public label: string;
	public type: SortType;
	public order: SortOrder;

	constructor(props) {
		super(props);
	}
}

export const SORT_MODE = OrderedMap({
	RECOMMENDED: new SortMode({
		key: SORT_MODE_KEY.RECOMMENDED,
		label: 'CP_OUR_RECOMMENDATION', // cannot localize here since this gets pre-computed
		type: SORT_TYPE.get(SORT_TYPE_KEY.RECOMMENDED),
		order: null, // RECOMMENDED does not require a sort order. The default though is ASC.
	}),
	POPULARITY: new SortMode({
		key: SORT_MODE_KEY.POPULARITY,
		label: 'CP_SORT_POPULARITY',
		type: SORT_TYPE.get(SORT_TYPE_KEY.POPULARITY),
		order: SORT_ORDER.get(SORT_ORDER_KEY.DESC),
	}),
	PRICE_LOW_TO_HIGH: new SortMode({
		key: SORT_MODE_KEY.PRICE_LOW_TO_HIGH,
		label: 'CP_PRICE_LOW_HIGH',
		type: SORT_TYPE.get(SORT_TYPE_KEY.PRICE),
		order: SORT_ORDER.get(SORT_ORDER_KEY.ASC),
	}),
	PRICE_HIGH_TO_LOW: new SortMode({
		key: SORT_MODE_KEY.PRICE_HIGH_TO_LOW,
		label: 'CP_PRICE_HIGH_LOW',
		type: SORT_TYPE.get(SORT_TYPE_KEY.PRICE),
		order: SORT_ORDER.get(SORT_ORDER_KEY.DESC),
	}),
});
