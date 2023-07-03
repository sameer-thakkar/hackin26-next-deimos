export type seatmapSeatsColumnProps = {
	inventoryMap?: any;
	selectedSeats?: any[];
	currency?: string;
	onSeatRemoved?: (...args: any[]) => any;
	onNextClick?: (...args: any[]) => any;
	onSeatAdd?: (...args: any[]) => any;
	lastAddedSeat?: any;
	lastRemovedSeat?: any;
	enableUndoMode?: (...args: any[]) => any;
	isUndoMode?: boolean;
	invalidBookableFromSelectedSeats?: any;
	nextButtonClicked?: boolean;
	toastMessageShown?: boolean;
	pricing?: any;
	product?: any;
	mbName?: string;
	clearSelectedSeats?: (...args: any[]) => void;
};
