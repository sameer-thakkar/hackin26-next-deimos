export type seatmapSeatSelectionPanelProps = {
	tgid?: string;
	selectedSeats?: any[];
	currency?: string;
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
