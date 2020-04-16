import { Record } from 'immutable';

export class ApplePayStore extends Record(
	{
		isAvailable: false,
		isRequestingAvailability: false,
	},
	'ApplePayStore',
) {
	public isAvailable: boolean;
	public isRequestingAvailability: boolean;

	constructor(props) {
		super(props);
	}
}
