import { ICurrency } from 'Constants/currency';

export type TClassCardProps = {
	tier: string;
	tourId: number;
	inventory: Record<string, any>;
	hasOtherPrices: boolean;
	isAvailable: boolean;
	isSelected: boolean;
	isFullWidth: boolean;
	tgid: string;
	currency: ICurrency;
	onSelect: () => void;
};

export type TClassCardData = {
	tier: string | undefined;
	inventory: any;
	isAvailable: boolean;
	hasOtherPrices: any;
	tourId: number;
};
