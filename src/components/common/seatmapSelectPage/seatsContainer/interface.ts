import { MutableRefObject } from 'react';

export type seatmapSeatsContainerProps = {
	selectedSeats?: any[];
	currency?: string;
	onSeatAdd?: (...args: any[]) => any;
	invalidBookableFromSelectedSeats?: any;
	clearSelectedSeats?: (...args: any[]) => any;
	seatRemoved?: (...args: any[]) => any;
	savedSeats: MutableRefObject<any[]>;
	id?: string | number;
	collapsed?: boolean;
};
