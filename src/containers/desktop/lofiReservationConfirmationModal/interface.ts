import type { MutableRefObject } from 'react';

export type TReservationModalProps = {
	showTransitionState: MutableRefObject<boolean>;
	closeOverlay: () => void;
	ctaContent?: any;
	seatNumbers: string;
	expiryTime: any;
	onTimeOver: () => void;
	id: string;
	seatsObject: any;
	isDesktop: boolean;
	isBroadwayExperiment?: boolean;
};
