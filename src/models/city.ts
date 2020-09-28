import { Record } from 'immutable';
import Country from './country';

class City extends Record({
	cityCode: null,
	country: null,
	countryDisplayName: '',
	discoverable: false,
	displayName: null,
	imageURL: '',
	phoneNumber: '+1 347 897 0100',
	smsNumber: '', // TODO:: replace this with our default sms number
	tagLine: '',
	timeZone: null,
	urlSlugs: null,
}) {
	public cityCode: string;
	public displayName: string;
	public discoverable: boolean;
	public countryDisplayName: string;
	public imageURL: string;
	public tagLine: string;
	public phoneNumber: string;
	public smsNumber: string;
	public country: Country;
	public timeZone: string;
	public urlSlugs: Map<string, string>;
	constructor(props) {
		super(props);
	}
}

export default City;
