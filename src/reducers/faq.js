import { List, Map } from 'immutable';
import { faqActions } from 'Actions/faq';
import Faq from 'Models/faq';
import { FaqStore } from 'Models/store/faq';

const initialState = new FaqStore({
	general: new List(),
	byCategoryId: {},
	status: {},
});

export const faqStore = (state = initialState, action) => {
	switch (action.type) {
		case faqActions.REQUEST_FAQS: {
			return state;
		}
		case faqActions.RECEIVE_FAQS: {
			const { generalFaqs, categoryFaqs } = action;
			const byCategoryId = categoryFaqs.reduce((acc, w) => {
				const { categoryId, faqs } = w;
				return acc.set(
					categoryId.toString(),
					faqs.map(x => new Faq(x)),
				);
			}, new Map({}));
			return state
				.setIn(
					['general'],
					generalFaqs.map(x => new Faq(x)),
				)
				.mergeIn(['byCategoryId'], byCategoryId);
		}
		default:
			return state;
	}
};
