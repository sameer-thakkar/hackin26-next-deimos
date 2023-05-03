import { MutableRefObject } from 'react';

export type CashbackLineComponentPropTypes = {
	$margin?: string;
	$ref?: MutableRefObject<HTMLDivElement | null>;
	cashbackAmount?: string | number;
	isPaxSelectionDrawer?: boolean;
	cashbackValue?: string | null;
};

export type CashbackBlockComponentPropTypes = {
	cashbackAmount?: string | number;
	$ref?: MutableRefObject<HTMLDivElement | null>;
	$margin?: string;
	heading?: string;
	tooltip?: JSX.Element;
};

export type CashbackComponentPropTypes = CashbackLineComponentPropTypes &
	CashbackBlockComponentPropTypes & {
		type?: 'block' | 'line';
		hsid?: string;
		product?: any;
		selectedVariantId?: number;
	};
