export type TitleProps = {
	isSelected: boolean;
	children: React.ReactNode;
	isUnavailable: boolean;
};

export type PriceProps = {
	currenciesMap: any;
	listingPrice: any;
	lang: string;
	isUnavailable: boolean;
};

export type SelectionItemProps = {
	icon: React.ElementType;
	text: string;
	disabled: boolean;
	onClick?: (event: any) => void;
	subtext?: string | null;
	isNextTab?: boolean;
};

export type SelectionSectionProps = {
	tgid: string;
	tour: any;
	booking: any;
	isSelected: boolean;
	listingPrice: any;
	isMoreDetailsExpanded: boolean;
	cardIndex: number;
};
