export type commonProps = {
	id: string;
	onClosestAvailableClick: (val?: any) => void;
	onTourClick?: (lang: string | null, isDefaultSelection?: boolean) => void;
	onDefaultTourNotAvailable?: () => void;
	selectByDefault?: boolean;
	languageSelected: string | null;
	setSelectedLanguage?: (lang: string | null) => void;
	showLoading?: boolean;
	clearBookingObjectOnLangChange?: boolean;
	isDropdownOpen?: boolean;
	toggleAutoScrollTimeEl?: Function;
	subStage?: any;
	showTimeStep?: boolean;
	couponCode?: any;
};

export type AdditionalProperty = {
	type: string;
	value: string;
};

export type onTourSelectProps = {
	tourId: string;
	scheduleInventory: any;
	variantId: number;
	isSelected?: boolean;
	defaultSelection?: boolean;
	tourObj: any;
	lang: string;
	isNextAvailable?: boolean;
	userTriggered?: boolean;
};

export type LanguageListItemProps = {
	showLoading?: boolean;
	tourObj: any;
	currency: any;
	isOpenDated?: boolean;
	filterLanguage: string;
	handleNonAvailableTour: (
		closestAvailableStrDate: string,
		lang: string,
	) => void;
	showBorder: boolean;
	isSelected: boolean;
	onTourSelect: (props: onTourSelectProps) => void;
	id: string;
	subStage?: any;
	showTimeStep?: boolean;
	couponCode?: any;
};
