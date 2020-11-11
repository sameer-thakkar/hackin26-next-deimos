import { Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';
import { categoryActions } from 'Actions/category';
import { reviewActions } from 'Actions/review';
import { wishlistActions } from 'Actions/wishlist';

export const fetchStore = (state = new Map({}), action) => {
	const fetched = url => state.set(url, new Date().getTime());
	switch (action.type) {
		case ActionTypes.RECEIVE_PRODUCT:
		case reviewActions.RECEIVE_REVIEWS_BY_TGID:
		case reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID:
		case categoryActions.RECEIVE_CATEGORIES:
		case ActionTypes.RECEIVE_PRODUCT_LIST:
		case ActionTypes.RECEIVE_CURRENCIES:
		case ActionTypes.RECEIVE_PRODUCTS:
		case ActionTypes.RECEIVE_CITIES:
		case wishlistActions.RECEIVE_USER_WISHLISTS:
		case ActionTypes.RECEIVE_BANNERS:
		case ActionTypes.RECEIVE_USER_GEO_LOCATION:
		case ActionTypes.RECEIVE_LANGUAGES:
			return fetched(action.url);
		default:
			return state;
	}
};

export const fetchingStatus = (state = new Map({ isFetching: 0 }), action) => {
	switch (action.type) {
		// FIXME: WTF is going on over here. Why do request and response have different types?
		// This is such a bad way of maintaining a state for ongoing and finished actions.
		case ActionTypes.REQUEST_PRODUCT:
		case reviewActions.REQUEST_REVIEWS:
		case ActionTypes.REQUEST_PRODUCT_LIST:
		case ActionTypes.REQUEST_CITIES:
		case ActionTypes.REQUEST_USER_GEO_LOCATION:
		case ActionTypes.REQUEST_CURRENCIES:
		case ActionTypes.REQUEST_PRODUCTS:
		case wishlistActions.REQUEST_USER_WISHLISTS:
		case ActionTypes.INCREMENT_API_COUNT:
		case ActionTypes.REQUEST_LANGUAGES: {
			return state.set('isFetching', state.get('isFetching') + 1);
		}
		case ActionTypes.RECEIVE_PRODUCT:
		case reviewActions.RECEIVE_REVIEWS_BY_TGID:
		case reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID:
		case ActionTypes.RECEIVE_PRODUCT_LIST:
		case ActionTypes.RECEIVE_CITIES:
		case ActionTypes.RECEIVE_USER_GEO_LOCATION:
		case ActionTypes.RECEIVE_CURRENCIES:
		case ActionTypes.RECEIVE_PRODUCTS:
		case wishlistActions.RECEIVE_USER_WISHLISTS:
		case ActionTypes.RECEIVE_LANGUAGES:
		case ActionTypes.DECREMENT_API_COUNT: {
			return state.set(
				'isFetching',
				Math.max(state.get('isFetching') - 1, 0),
			);
		}
		default:
			return state;
	}
};
