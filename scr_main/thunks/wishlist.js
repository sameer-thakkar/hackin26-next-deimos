import { List } from 'immutable';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import {
	receiveAddProductsToWishlist,
	receiveCreateWishlist,
	receiveRemoveProductsFromWishlist,
	receiveUserWishlists,
	receiveWishlists,
	requestAddProductsToWishlist,
	requestCreateWishlist,
	requestRemoveProductsFromWishlist,
	requestUserWishlists,
	showWishlistModal,
} from 'Actions/wishlist';
import { fetchProductCards } from './product';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { notify } from 'Utils/notify';
import fetch from 'Utils/fetchWrapper';

export const createWishlist = (userId, title) => dispatch => {
	dispatch(incrementAPICount());

	dispatch(requestCreateWishlist({ userId, title }));

	const opts = {
		method: 'post',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ title }),
	};

	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v2/wishlist/create`, opts)
		.then(response => response.json())
		.then(json => {
			// set wishlists objects
			dispatch(receiveWishlists({ wishlists: [json] }));

			// set wishlists by user
			dispatch(
				receiveCreateWishlist({ userId, createdWishlistId: json.id }),
			);

			dispatch(decrementAPICount());
			return json;
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const fetchUserWishlists = userId => dispatch => {
	dispatch(requestUserWishlists({ userId }));
	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/wishlist/list-by/user/${userId}`,
	)
		.then(response => response.json())
		.then(json => {
			// set wishlist objects
			dispatch(receiveWishlists({ wishlists: json.items }));

			// set wishlists by user
			dispatch(
				receiveUserWishlists({
					userId,
					wishlistIds: json.items.map(w => w.id),
				}),
			);

			return json;
		})
		.then(json => {
			if (json.items.length === 0) {
				dispatch(createWishlist(userId, 'My Wishlist'));
			}
			return json;
		})
		.then(json => {
			const productIds = json.items.reduce(
				(acc, w) => acc.concat(w.tourGroupIds),
				[],
			);
			return dispatch(fetchProductCards({ productIds }));
		})
		.catch(err => {
			dispatch(decrementAPICount());
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const addProductsToWishlist = (wishlistId, productIds) => dispatch => {
	dispatch(incrementAPICount());

	dispatch(requestAddProductsToWishlist({ wishlistId, productIds }));

	const opts = {
		method: 'post',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(productIds),
	};

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/wishlist/${wishlistId}/add`,
		opts,
	)
		.then(() => {
			dispatch(receiveAddProductsToWishlist({ wishlistId, productIds }));
			dispatch(decrementAPICount());
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const removeProductsFromWishlist = (
	wishlistId,
	productIds,
) => dispatch => {
	dispatch(incrementAPICount());

	dispatch(requestRemoveProductsFromWishlist({ wishlistId, productIds }));

	const opts = {
		method: 'post',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(productIds),
	};

	return fetch(
		`${UrlUtils.getApiBaseUrl()}/api/v2/wishlist/${wishlistId}/remove`,
		opts,
	)
		.then(() => {
			dispatch(
				receiveRemoveProductsFromWishlist({ wishlistId, productIds }),
			);
			dispatch(decrementAPICount());
		})
		.catch(err => {
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};

export const createAndAddToWishlist = (userId, title, productIds) => dispatch =>
	dispatch(createWishlist(userId, title)).then(json => {
		dispatch(addProductsToWishlist(json.id, productIds));
		return json;
	});

export const requestWishlist = (productId, isWishlisted) => (
	dispatch,
	getState,
) => {
	const state = getState();
	const { wishlistStore } = state;
	const user = StateUtils.getUser(state);
	if (user) {
		const userId = user.get('customerId').toString();
		const userWishlistIds =
			wishlistStore.getIn(['byUserId', userId, 'ids']) || new List([]);
		if (userWishlistIds.size === 1) {
			const wishlistId = userWishlistIds.get(0);
			if (isWishlisted) {
				dispatch(
					removeProductsFromWishlist(wishlistId, [productId]),
				).then(json => {
					notify.show('Removed from wishlist', 'success', 3000);
					return json;
				});
			} else {
				dispatch(addProductsToWishlist(wishlistId, [productId])).then(
					json => {
						notify.show('Added to wishlist', 'success', 3000);
						return json;
					},
				);
			}
		} else {
			dispatch(showWishlistModal({ productId }));
		}
	} else {
		dispatch(showWishlistModal({ productId }));
	}
};
