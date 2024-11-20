export type BroadwayItineraryCardProps = {
	id?: string;
	product?: any;
	booking?: any;
	pricing?: any;
	ctaSection?: any;
	disclaimerText?: string | null;
	disclaimerHeading?: string | null;
	displayBorder?: boolean;
	seatNumbers?: string | null;
	customDisclaimerHeadingFontStyling?: any;
	addPadding?: boolean;
	editClickHandler?: Record<'date' | 'time' | 'pax' | 'variant', () => void>;
	isDesktop: boolean;
	seatsObject?: any;
	svgData?: string;
	isMinimapExperiment?: boolean;
	timer?: React.ReactNode | null;
};
