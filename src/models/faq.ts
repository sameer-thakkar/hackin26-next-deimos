import { Record } from 'immutable';

class Faq extends Record(
	{
		answerInHtml: '',
		question: '',
	},
	'Faq',
) {
	public question: string;
	public answerInHtml: string;
}

export default Faq;
