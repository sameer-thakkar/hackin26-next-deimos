import type { ReactElement } from 'react';
import type {
	Booking,
	Boundary,
	PredefinedLocation,
	UserField,
} from 'src/types/booking';
import type { Pricing } from 'src/types/pricing';

import type { LOCATION_SOURCE } from 'Components/common/pickupFieldCheckout/constants';

export type TPickupLocationFieldMeta = {
	index: number;
	tourId: number;
	pickupLocationField: UserField;
};

export type TPickupLocationFields = Array<TPickupLocationFieldMeta>;

export type TPickupLocation = PredefinedLocation & {
	invalidLocation?: boolean;
	distance?: string;
	placeId?: string;
	source?: LOCATION_SOURCE | null;
	distanceMeters?: number;
};

export type TPickupFieldWrapperProps = {
	isMobile?: boolean;
	pickupLocationFields: TPickupLocationFields;
	isCombo: boolean;
	booking: Booking;
	pricing: Pricing;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
	forceValidate?: boolean;
};

export type TPickupFieldInputProps = {
	isMobile?: boolean;
	pricing?: Pricing;
	forceValidate?: boolean;
};

export type TPickupFieldHeaderProps = {
	isMobile?: boolean;
};

export type TPickupFieldProps = {
	isMobile?: boolean;
	pickupLocationField?: UserField;
	isCombo?: boolean;
	booking?: Booking;
	pricing?: Pricing;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
	forceValidate?: boolean;
};

export type TPickupPopupSlideProps = {
	isMobile?: boolean;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
};

export type TPickupModalProps = {
	isMobile?: boolean;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
};

export type TViewOnMapCTAProps = {
	onClick: () => void;
	iconRight?: ReactElement;
	iconLeft?: ReactElement;
	text: string;
	linkType?: 'grey1';
};

export type TPickupCommonContentProps = {
	isMobile?: boolean;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
};

export type TPickupSearchResultItemProps = {
	id: string;
	mainText: string;
	secondaryText: string;
	onClick: () => void;
	isMobile: boolean;
	activeItem: string | null;
	handleHoldStart: (id: string) => void;
	handleHoldEnd: () => void;
	showPickupAvailable?: boolean;
	selected?: boolean;
	distance?: string | null;
	fetchingDistanceMatrix?: boolean;
	isPredefinedLocation?: boolean;
	searchQuery: string;
	shouldAnimate?: boolean;
	isInitialModalOpen?: boolean;
	setIsInitialModalOpen?: (isInitial: boolean) => void;
};

export type TPickupSearchResultProps = {
	predictions: google.maps.places.AutocompleteSuggestion[];
	setSessionToken: (
		sessionToken: google.maps.places.AutocompleteSessionToken | null,
	) => void;
	isMobile?: boolean;
	searchQuery: string;
	setSearchQuery: (searchQuery: string) => void;
	showPickupAvailable: boolean;
	setShowPickupAvailable: (showPickupAvailable: boolean) => void;
	isLoadingPredictions?: boolean;
	isHeaderVisible?: boolean;
};

export type TSearchContainerProps = {
	isMobile?: boolean;
	predictions: google.maps.places.AutocompleteSuggestion[];
	setSessionToken: (
		sessionToken: google.maps.places.AutocompleteSessionToken | null,
	) => void;
	isLoading: boolean;
	showPickupAvailable: boolean;
	setShowPickupAvailable: (showPickupAvailable: boolean) => void;
};

export type TPredefinedLocationPickerProps = {
	predefinedLocations: PredefinedLocation[];
};

export type TConfirmLocationPopupProps = {
	isMobile?: boolean;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
	mainSwipeSheetContainerRef?: React.RefObject<HTMLDivElement>;
};

export type TConfirmLocationContentProps = {
	isMobile?: boolean;
	onSetUserDetails?: (
		bookingId: number,
		userDetails: Array<UserField[]>,
	) => void;
	onSetTourUserDetails?: (
		bookingId: number,
		tourId: number,
		userDetails: Array<UserField[]>,
	) => void;
	overrideSelectedLocation?: TPickupLocation | null;
};

export type TAreaLocationPickerProps = {
	boundaries: Boundary[];
};

export type TSearchInputProps = {
	handleSearchQueryChange: (query: string) => void;
	searchQuery: string;
	setSearchQuery: (query: string) => void;
	setShowPickupAvailable: (show: boolean) => void;
	handleOnFocus: () => void;
	handleOnBlur: () => void;
	predictions: google.maps.places.AutocompleteSuggestion[];
	isLoadingPredictions: boolean;
	setSessionToken: (
		sessionToken: google.maps.places.AutocompleteSessionToken | null,
	) => void;
	isMobile: boolean;
	showPickupAvailable: boolean;
	inputRef: React.RefObject<HTMLInputElement>;
};

export type TConfirmLocationSkeletonLoaderProps = {
	isMobile?: boolean;
};
