export type seatmapSeatDetailsProps = {
	id?: string;
	row?: string;
	seat?: string;
	section?: string;
	priceWithCurrency?: string;
	color?: string;
	currency?: string;
	originalPrice?: string;
	description?: string;
	discount?: string;
	isInvalid: boolean;
	isUndoSeat: boolean;
	deleted?: boolean;
	isMoveUp?: boolean;
	moveUpHeight?: number;
	onCloseClick?: (...args: any[]) => any;
	setDeletedSeatHeight?: (...args: any[]) => any;
	cleared?: boolean;
	idx: number;
	seatDetails: {
		currency: string;
		originalPrice: string;
		price: string;
	};
	onSeatViewClick?: (props: {
		row: string;
		seat: string;
		section: string;
		idx: number;
	}) => void;
	index?: number;
};
