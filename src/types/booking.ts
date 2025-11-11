export type BookingDetailsPayload = {
	comment: string;
	inventoryDate: string;
	inventoryTime: string;
	tourGroupId: string;
	tourId: string;
	peopleProfile: any;
	pricePayable: number;
	seatInfos: any;
	clientLanguage?: string | null;
	billableValue: any;
	itineraryComment?: string | null;
	clientTimezone: string;
	reserveSessionId?: string;
	airportTransferQuoteId?: string;
};

export type ItineraryDetails = {
	bnpl: {
		amount: {
			value: number;
			currencyCode: string;
			currencyLocalSymbol: string;
		};
		scheduledCharge: {
			timestampUTC: string;
			timestampLocal: {
				timestamp: string;
				timezone: string;
			};
		};
		status: string;
		isEligibleForPayNow: boolean;
		chargeBeforeCancellationDeadlineHours: number;
		isScheduledChargeInProgress: boolean;
		chargeDeadline: {
			timestampUTC: string;
			timestampLocal: {
				timestamp: string;
				timezone: string;
			};
		};
	} | null;
};

export type Booking = {
	bookingId: null;
	bookingResponse: BookingResponse;
	breakup: null;
	comboSelections: any;
	fetchingBreakup: null;
	groupSize: number;
	id: number;
	instantCheckout: boolean;
	isBookButtonLocked: boolean;
	itineraryComment: null;
	itineraryDetails: ItineraryDetails;
	language: null | string;
	paymentError: null;
	paymentCard: null;
	promoObject: {
		isApplied: boolean;
		shallApplyPromoCode: boolean;
		appliedPromoCode?: string;
		promoCode?: string;
	};
	seatMapInfo: null;
	selectedDate: string;
	selectedTime: string;
	selectedTourId: number;
	selectedVariantId: number;
	selectionMap: SelectionMap;
	stage: null;
	userFields: Array<UserField[]>;
	fingerprintVisitorDetails: null;
	comboUpsell: ComboUpsell;
	airportTransfers?: {
		quoteId: string;
	};
	flexiCancellationOptIn?: boolean;
	isReserveNowPayLaterSelected?: boolean;
};

export type BookingResponse = {
	bookedStatus: null;
	duration: number;
	freeTourInfo: FreeTourInfo;
	id: number;
	inventoryDiscount: number;
	inventoryLocalDate: string;
	inventoryLocalTime: string;
	paymentTransactionId: null;
	priceCouponDiscount: number;
	pricePayable: number;
	pricePayableClientCurrencyAmount: number;
	pricePayableClientCurrencyCode: string;
	pricePayableClientCurrencySymbol: string;
	pricePayableCurrencyCode: string;
	pricePayableUsd: number;
	seatmapInfo: any[];
	secureId: string;
	securePaymentVerificationInfo: SecurePaymentVerificationInfo;
	status: string;
	totalCashback: number;
	totalExtraCharges: number;
	transactionAmount: number;
	uiOrderId: null;
};

export type FreeTourInfo = {
	id: null;
	name: string;
	biLink: string;
	discount: null;
	code: null;
};

export type SecurePaymentVerificationInfo = {
	performRedirect: null;
	redirectUrl: null;
	redirectType: null;
};

export type ComboUpsell = {
	data: null;
	status: {
		isFetching: null | boolean;
	};
};

export type SelectionMap = {
	[type: string]: number;
};

export type UserField = {
	id: number;
	required: boolean;
	tourId: number;
	vendorId: number;
	value: string;
	level: string;
	name: string;
	userFieldOptions: null;
	dataType: string;
	displayName: string;
	description: string;
	type: string;
	fieldID: number;
	edited: boolean;
	customFieldType?: string;
	unFormattedValue?: string | null;
	countryDialCode?: string | null;
	address?: string;
	latitude?: number;
	longitude?: number;
	locationConfig?: LocationConfig | null;
};

export type LocationConfig = {
	id: number;
	tourUserFieldId: number;
	locationType: string;
	predefinedLocations?: PredefinedLocation[];
	boundaries?: Boundary[];
	timingType?: string;
	note?: PickupLocationNote | null;
};

export type PredefinedLocation = {
	id: number;
	latitude: number;
	longitude: number;
	displayName: string;
	address: string;
	timingConfig?: TimingConfig | null;
	note?: PickupLocationNote | null;
};

export type Boundary = {
	metadata: {
		geojson: {
			type: string;
			coordinates: Array<Array<[number, number]>>;
		};
	};
	isPlace: boolean;
	displayName: string;
	timingConfig?: TimingConfig | null;
	note?: PickupLocationNote | null;
};

export type TimingConfig = {
	timingType?: string;
	startTime?: string;
	endTime?: string;
	minPeriod?: number;
	maxPeriod?: number;
};

export type PickupLocationNote = {
	content?: string | null;
	language?: string | null;
};

export const CurrencyDecisionSource = {
	IP_COUNTRY: 'IP_COUNTRY',
	USER_PAYMENT_CARD_COUNTRY: 'USER_PAYMENT_CARD_COUNTRY',
	TOUR_COUNTRY: 'TOUR_COUNTRY',
} as const;
