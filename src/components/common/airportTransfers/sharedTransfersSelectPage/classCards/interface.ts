import type { AdditionalProperty } from 'Utils/sharedAirportTransfer/types';

import type { ICurrency } from 'Constants/currency';

export type TClassCardProps = {
	tier: string;
	tierProperty: AdditionalProperty | undefined;
	tourId: number;
	inventory: Record<string, any>;
	hasOtherPrices: boolean;
	isAvailable: boolean;
	isSelected: boolean;
	isFullWidth: boolean;
	tgid: string;
	currency: ICurrency;
	onSelect: () => void;
	index: number;
};

export type TClassCardData = {
	tier: string | undefined;
	inventory: any;
	isAvailable: boolean;
	hasOtherPrices: any;
	tourId: number;
};
