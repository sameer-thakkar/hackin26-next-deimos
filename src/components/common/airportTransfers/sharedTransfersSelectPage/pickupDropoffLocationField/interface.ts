import type { ReactNode } from 'react';

import type { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

export type TOption = {
	value: string;
	displayValue: string;
	priceString: string;
	isAvailable: boolean;
};

export type TPickupDropoffLocationFieldProps = {
	position: 'first' | 'second';
	label: {
		withValue: string;
		withoutValue: string;
	};
	displayValue: string | null;
	options: TOption[];
	selectedOption: TOption | null;
	onOptionSelect: (option: TOption) => void;
	fieldIcon: ReactNode;
	optionsIcon: ReactNode;
	isMobile?: boolean;
	showNoBorderOnMobile?: boolean;
	ignoredClickElementRefs: React.RefObject<HTMLElement>[];
	className: string;
	isOptionSelectionOpen: boolean;
	setIsOptionSelectionOpen: (value: boolean) => void;
	showSingleLocationToastOnDesktop?: ({
		text,
		show,
	}: {
		text: string;
		show: boolean;
	}) => void;
	animateChevron: boolean;
	type: keyof Pick<typeof TOUR_PROPERTY_TYPE, 'AIRPORT' | 'DESTINATION'>;
};
