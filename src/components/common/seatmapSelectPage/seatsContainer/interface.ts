import { MutableRefObject } from 'react';

import { ICurrency } from 'Constants/currency';

export type seatmapSeatsContainerProps = {
	selectedSeats?: any[];
	currency: ICurrency;
	onSeatAdd?: (...args: any[]) => any;
	invalidBookableFromSelectedSeats?: any;
	clearSelectedSeats?: (...args: any[]) => any;
	seatRemoved?: (...args: any[]) => any;
	savedSeats: MutableRefObject<any[]>;
	id?: string | number;
	collapsed?: boolean;
};
