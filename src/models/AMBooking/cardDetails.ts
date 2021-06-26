import { Record } from 'immutable';

class CardDetails extends Record(
	{
		cardFirst6: null,
		cardFirst8: null,
		cardHolderName: null,
		cardLast4: null,
		country: null,
		token: null,
	},
	'CardDetails',
) {
	public cardFirst6: string;
	public cardFirst8: string;
	public cardHolderName: string;
	public cardLast4: string;
	public country: string;
	public token: string;
}

export default CardDetails;
