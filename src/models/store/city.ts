import { Map, Record } from 'immutable';
import Currency from '../currency';

export class CountryByCode extends Record({
	currencyCode: null,
	displayName: null,
}) {
	public displayName: string;
	public currencyCode: string;

	constructor(props) {
		super(props);
	}
}

export class CityByCode extends Record({
	cityCode: null,
	countryCode: null,
	displayName: null,
	imageURL: null,
	phoneNumber: null,
	smsNumber: null,
	tagLine: null,
}) {
	public displayName: string;
	public imageURL: string;
	public tagLine: string;
	public phoneNumber: string;
	public smsNumber: string;
	public countryCode: string;
	public cityCode: string;

	constructor(props) {
		super(props);
	}
}

export class CityStore extends Record({
	cityByCode: null,
	countryByCode: null,
	currencyByCode: null,
	status: null,
}) {
	public cityByCode: Map<string, CityByCode>;
	public countryByCode: Map<string, CountryByCode>;
	public currencyByCode: Map<string, Currency>;
	public status: Map<any, any>;

	constructor(props) {
		super(props);
	}
}
