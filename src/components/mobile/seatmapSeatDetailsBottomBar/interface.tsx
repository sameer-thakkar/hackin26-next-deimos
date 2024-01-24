export type seatmapSeatDetailsBottomBarProps = {
	handleToggleView: (...args: any[]) => any;
	selectedSeats?: any[];
	totalPrice: string;
	scratchPrice: string;
	totalPriceWithoutCurrency: number;
	scratchPriceWithoutCurrency: number;
	collapsed?: boolean;
	nextButtonClicked?: boolean;
	onNextClick?: (...args: any[]) => any;
};
