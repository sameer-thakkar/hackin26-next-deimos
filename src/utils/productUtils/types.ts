import type { TIntlAdapter, TIntlMessages } from 'I18n/types';

export type TProductCityLike = {
	displayName?: string;
};

export type TProductListingPriceLike = {
	currencyCode?: string;
	finalPrice?: number;
};

export type TProductMetaLike = Record<string, any> & {
	city?: TProductCityLike;
	currency?: {
		code?: string;
	};
	displayTags?: string[];
	imageUploads?: Array<{
		alt?: string;
		url?: string;
	}>;
	listingPrice?: TProductListingPriceLike | null;
	metaDescription?: string;
	metaTitle?: string;
	name?: string;
	primaryCollection?: {
		displayName?: string;
	};
	supportedLanguages?: string[];
};

export type TResolveIntlOptions = {
	intl?: TIntlAdapter;
	messages?: TIntlMessages;
};

export type TProductMetaTagsOptions = {
	product?: TProductMetaLike | null;
	paramLang?: string;
	messages?: TIntlMessages;
};

export type TPolicyDetails = Record<string, any>;

export type TBookingSelection = {
	bookingId?: number;
	selectedTourDate?: string;
	selectedTourTime?: string;
};

export type TBookingLike = {
	comboSelections?: Record<string, TBookingSelection>;
	selectedDate?: string;
	selectedTime?: string;
};

export type TCancellationPolicyStringOptions = {
	cancellationPolicy: TPolicyDetails;
	reschedulePolicy?: TPolicyDetails;
	ticketValidity: TPolicyDetails;
	isBookingFlow?: boolean;
	booking?: TBookingLike;
	bookingId?: string | null;
	returnValuesInsteadOfString?: boolean;
	lang?: string;
	messages?: TIntlMessages;
	intl?: TIntlAdapter;
};

export type TCancellationPolicyContentOptions = Omit<
	TCancellationPolicyStringOptions,
	'returnValuesInsteadOfString'
>;

export type TTicketValidityStringOptions = {
	ticketValidity?: TPolicyDetails;
	messages?: TIntlMessages;
	intl?: TIntlAdapter;
};
