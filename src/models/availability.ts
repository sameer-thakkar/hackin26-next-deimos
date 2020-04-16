import { Record } from 'immutable';

class Availability extends Record(
	{
		isLimited: false,
		seatsLeft: 0,
	},
	'Availability',
) {
	public isLimited: boolean;
	public seatsLeft: number;
}

export default Availability;
