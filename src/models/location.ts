import { Record } from 'immutable';

class Location extends Record(
	{
		addressLine1: '',
		addressLine2: '',
		cityName: '',
		countryCode: '',
		latitude: null,
		longitude: null,
		postalCode: '',
		state: '',
	},
	'Location',
) {
	public latitude?: number;
	public longitude?: number;
	public addressLine1: string;
	public addressLine2: string;
	public cityName: string;
	public postalCode: string;
	public state: string;
	public countryCode: string;

	constructor(props) {
		super(props);
	}
}

export default Location;
