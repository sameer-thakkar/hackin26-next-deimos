import type { TOperatingSchedule } from 'Components/desktop/operatingHoursTable/type';

export enum MediaType {
	IMAGE = 'IMAGE',
	VIDEO = 'VIDEO',
	PDF = 'PDF',
}

export enum MediaSourceType {
	PARTNER = 'PARTNER',
	SOURCED = 'SOURCED',
	IN_HOUSE = 'IN_HOUSE',
	HEADOUT_GUEST = 'HEADOUT_GUEST',
}

export type TMedia<T = null> = {
	url: string;
	type: T extends null ? MediaType : T;
	metadata?: {
		altText?: string;
		height?: number;
		width?: number;
		videoDuration?: number | null;
		uploadDate: string;
		filename?: string | null;
		fileSize?: number;
	};
	info?: {
		sourceType: MediaSourceType;
		sourceUrl?: string | null;
		credit?: string | null;
		filename?: string | null;
		fileSize?: number | null;
		title?: string | null;
		videoFallbackUrl?: string | null;
		imageRedirectUrl?: string | null;
	};
};

export type TPaginationParams<T = any> = {
	items: Array<T>;
	nextUrl?: string | null;
	prevUrl?: string | null;
	total: number;
	nextOffset?: number | null;
	prevOffset?: number | null;
};

export type TMicroBrandInfo = {
	descriptors?: any;
	highlights?: any;
	supportedLanguages?: string[];
	metaTitle?: string;
	metaDescription?: string;
};

export type TRatingsInfo = {
	ratingsCount: number;
	averageRating: number;
};

export type TPOIInfo = {
	poi: TPOIObj;
};

export type TPOIObj = {
	id: number;
	name: string;
	type?: string;
	subType?: string;
	parentPOIId?: number;
	childPOIIds?: number[];
	linkedCollectionId?: number;
	linkedTourGroups?: number[];
	nature: any;
	yearOpened?: string;
	unescoYear?: string;
	architectedBy?: string;
	architecturalStyle?: string;
	visitorsPerYear?: number;
	seatingCapacity: any;
	expectedWaitTime: any;
	bestTimeToVisit: any;
	recommendedDuration: any;
	location: any;
	operatingSchedules: TOperatingSchedule[];
	content: any | null;
};

export type TCurrency = {
	code: string;
	currencyName: string;
	symbol: string;
	localSymbol: string;
	precision: number;
	currency:
		| 'EUR'
		| 'GBP'
		| 'AED'
		| 'USD'
		| 'SGD'
		| 'AUD'
		| 'THB'
		| 'INR'
		| 'HKD'
		| 'KRW'
		| 'CAD'
		| 'JPY'
		| 'NZD'
		| 'CHF'
		| 'ZAR'
		| 'MYR'
		| 'BRL'
		| 'RUB'
		| 'SEK'
		| 'IDR'
		| 'ISK'
		| 'MOP'
		| 'CNY'
		| 'TWD'
		| 'MXN'
		| 'EGP'
		| 'QAR'
		| 'SAR'
		| 'DKK'
		| 'AFN'
		| 'ALL'
		| 'AMD'
		| 'ANG'
		| 'AOA'
		| 'ARS'
		| 'AWG'
		| 'AZN'
		| 'BAM'
		| 'BBD'
		| 'BDT'
		| 'BGN'
		| 'BHD'
		| 'BIF'
		| 'BMD'
		| 'BND'
		| 'BOB'
		| 'BSD'
		| 'BTN'
		| 'BWP'
		| 'BYR'
		| 'BZD'
		| 'CDF'
		| 'CLP'
		| 'COP'
		| 'CRC'
		| 'CUC'
		| 'CUP'
		| 'CVE'
		| 'CZK'
		| 'DJF'
		| 'DOP'
		| 'DZD'
		| 'ERN'
		| 'ETB'
		| 'FJD'
		| 'FKP'
		| 'GEL'
		| 'GGP'
		| 'GHS'
		| 'GIP'
		| 'GMD'
		| 'GNF'
		| 'GTQ'
		| 'GYD'
		| 'HNL'
		| 'HRK'
		| 'HTG'
		| 'HUF'
		| 'ILS'
		| 'IMP'
		| 'IQD'
		| 'IRR'
		| 'JEP'
		| 'JMD'
		| 'JOD'
		| 'KES'
		| 'KGS'
		| 'KHR'
		| 'KMF'
		| 'KPW'
		| 'KWD'
		| 'KYD'
		| 'KZT'
		| 'LAK'
		| 'LBP'
		| 'LKR'
		| 'LRD'
		| 'LSL'
		| 'LTL'
		| 'LVL'
		| 'LYD'
		| 'MAD'
		| 'MDL'
		| 'MGA'
		| 'MKD'
		| 'MMK'
		| 'MNT'
		| 'MRO'
		| 'MUR'
		| 'MVR'
		| 'MWK'
		| 'MZN'
		| 'NAD'
		| 'NGN'
		| 'NIO'
		| 'NOK'
		| 'NPR'
		| 'OMR'
		| 'PAB'
		| 'PEN'
		| 'PGK'
		| 'PHP'
		| 'PKR'
		| 'PLN'
		| 'PYG'
		| 'RON'
		| 'RSD'
		| 'RWF'
		| 'SBD'
		| 'SCR'
		| 'SDG'
		| 'SHP'
		| 'SLL'
		| 'SOS'
		| 'SPL'
		| 'SRD'
		| 'SSP'
		| 'STD'
		| 'SVC'
		| 'SYP'
		| 'SZL'
		| 'TJS'
		| 'TMT'
		| 'TND'
		| 'TOP'
		| 'TRY'
		| 'TTD'
		| 'TVD'
		| 'TZS'
		| 'UAH'
		| 'UGX'
		| 'UYU'
		| 'UZS'
		| 'VEF'
		| 'VND'
		| 'VUV'
		| 'WST'
		| 'XAF'
		| 'XCD'
		| 'XDR'
		| 'XOF'
		| 'XPF'
		| 'YER'
		| 'ZMW'
		| 'ZWD';
};
