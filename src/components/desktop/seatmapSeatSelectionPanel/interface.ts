import type { ICurrency } from 'Constants/currency';

export type seatmapSeatSelectionPanelProps = {
	tgid?: string;
	selectedSeats?: any[];
	currency: ICurrency;
	onSeatAdd?: (...args: any[]) => any;
	invalidBookableFromSelectedSeats?: any;
	clearSelectedSeats?: (...args: any[]) => any;
	seatRemoved?: (...args: any[]) => any;
	onNextClick: () => void;
	nextButtonClicked?: boolean;
	onEdit: () => void;
	isClosing: boolean;
	hasPromotionBanner?: boolean;
};
