type IListingPrice = {
	currencyCode: string;
	originalPrice: number;
	finalPrice: number;
	minimumPayablePrice: number;
	type: 'PER_PERSON' | 'PER_GROUP';
	otherPricesExist: boolean;
	bestDiscount: number;
	cashbackValue: number;
	cashbackType: 'ABSOLUTE' | 'PERCENTAGE';
	tourId: number;
};

export type SectionNavigatorProps = {
	sections: SectionNavigatorItem[];
	topOffset: number;
	listingPrice: IListingPrice;
	onSectionClick?: (section: string) => void;
	onExpandSection?: (sectionId: string) => void;
	onMenuToggle?: () => void;
};

export type SectionNavigatorItem = {
	label: string;
	sectionId: string;
	isNew?: boolean;
};
