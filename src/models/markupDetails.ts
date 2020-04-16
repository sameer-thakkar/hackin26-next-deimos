import { Record } from 'immutable';

class MarkupDetails extends Record(
	{
		markUpEnabled: false,
		markup: null,
		markupCurrencyCode: null,
		markupType: 'ABSOLUTE',
	},
	'Markup',
) {
	public markUpEnabled: boolean;
	public markupType: string;
	public markupCurrencyCode: string;
	public markup: number;
}

export default MarkupDetails;
