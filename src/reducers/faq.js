import { faqActions } from 'Actions/faq';

const initialState = {
	general: [],
	byCategoryId: {},
	status: {},
};

export const faqStore = (state = initialState, action) => {
	switch (action.type) {
		case faqActions.REQUEST_FAQS: {
			return state;
		}
		case faqActions.RECEIVE_FAQS: {
			const { generalFaqs, categoryFaqs } = action;
			const byCategoryId = categoryFaqs.reduce((acc, w) => {
				const { categoryId, faqs } = w;
				return {
					...acc,
					[categoryId.toString()]: faqs.map(x => x),
				};
			}, {});
			return {
				...state,
				general: generalFaqs.map(x => x),
				byCategoryId: {
					...state.byCategoryId,
					byCategoryId,
				},
			};
		}
		default:
			return state;
	}
};
