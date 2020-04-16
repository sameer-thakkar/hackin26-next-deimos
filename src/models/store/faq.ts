import { List, Map, Record } from 'immutable';
import Faq from '../faq';

export class FaqStore extends Record({
	byCategoryId: null,
	general: null,
}) {
	public general: List<Faq>;
	public byCategoryId: Map<string, List<Faq>>;
}
