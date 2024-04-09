import { Dispatch, MouseEventHandler, SetStateAction } from 'react';

export type GuidedTourPopupPropsType = {
	onClose: () => void;
	onSkip: () => void;
	id: string;
	lang: string;
	imgUrl?: string;
	selectedTicketPrice: number;
	ticketTgid?: string;
	ticketVariantId?: string;
	onCheckoutClick: (
		id: string,
		tourId: string,
		variantId: string,
		selectedTime: string,
		selectedDate: string,
		pricing: string,
	) => void;
	params: any;
	onVariantChange: any;
	onTourClick: any;
	onSlotSelect: any;
	setClosestAvailableDate: any;
	setBookingTime: any;
};

export type TReviewProps = {
	reviewText?: string;
	children?: React.ReactNode;
	className?: string;
	isMobile?: boolean;
};

export type TMoreDetailsSectionProps = {
	content: string;
	heading?: string;
};

export type GuidedTourVariantSectionProps = {
	id: string;
	product: any;
	pricing: any;
	isPriceFetchInProgress: boolean;
	globalTrackingProperties: any;
	shakeVariantHeading: boolean;
	setShakeVariantHeading: Dispatch<SetStateAction<boolean>>;
	ticketTgid?: string;
	params: any;
	onVariantChange: any;
	onTourClick: any;
	onSlotSelect: any;
	setClosestAvailableDate: any;
	setBookingTime: any;
	selectedDate: any;
	selectedVariantId: any;
	inventoryData: any;
};

export type GuidedTourPopupSidepanelProps = {
	product: any;
	imgUrl?: string;
	isMoreDetailsPopupOpen: boolean;
	setMoreDetailsPopupOpen: Dispatch<SetStateAction<boolean>>;
	priceDiff: number;
	globalTrackingProperties: any;
	onMoreDetailsClose: (e: any) => void;
};
