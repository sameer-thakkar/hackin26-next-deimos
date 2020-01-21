import { Record } from 'immutable';

class SeatmapInfo extends Record(
	{
		metadata: null,
		price: 0,
		row: null,
		seatCode: null,
		seatNumber: null,
		section: null,
	},
	'SeatmapInfo',
) {
	public metadata: string;
	public price: number;
	public row: string;
	public seatCode: string;
	public seatNumber: string;
	public section: string;
}

export default SeatmapInfo;
