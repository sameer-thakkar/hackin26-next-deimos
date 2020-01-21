import { List, Record } from 'immutable';

export class TourUserCustomFieldEnumValues extends Record(
	{
		id: null,
		value: null,
	},
	'TourUserCustomFieldEnumValues',
) {
	public id: number;
	public value: string;
}

export class TourUserCustomField extends Record(
	{
		id: null,
		name: null,
		tourUserCustomFieldEnumValues: null,
		tourUserFieldId: null,
		type: null,
	},
	'TourUserCustomField',
) {
	public id?: number;
	public name?: string;
	public tourUserFieldId?: number;
	public type?: string;
	public tourUserCustomFieldEnumValues?: List<TourUserCustomFieldEnumValues>;

	constructor(props) {
		super(props);
	}
}

export class TourUserFieldType extends Record(
	{
		dataType: null,
		displayName: null,
		errorMessage: null,
		maxLength: null,
		maxValue: null,
		minLength: null,
		minValue: null,
		name: null,
	},
	'TourUserFieldType',
) {
	public name: string;
	public displayName: string;
	public dataType?: string;
	public minLength?: number;
	public maxLength?: number;
	public minValue?: number;
	public maxValue?: number;
	public errorMessage?: string;

	constructor(props) {
		super(props);
	}
}

export class TourUserField extends Record(
	{
		customFieldType: null,
		dataType: null,
		displayName: null,
		errorMessage: null,
		id: null,
		level: null,
		maxLength: null,
		maxValue: null,
		minLength: null,
		minValue: null,
		name: null,
		required: null,
		tourId: null,
		tourUserCustomFieldEnumValues: null,
		value: null,
	},
	'TourUserField',
) {
	public id: number;
	public errorMessage: any;
	public required: any;
	public tourId: number;
	public minLength: any;
	public maxLength: any;
	public minValue: any;
	public maxValue: any;
	public value: any; // TODO: Check if this can be Integer also?
	public level: string;
	public name: string;
	public displayName: string;
	public dataType: any;
	public customFieldType: any;
	public tourUserCustomFieldEnumValues: any;

	constructor(props) {
		super(props);
	}
}
