import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getUser } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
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

import { strings } from 'Constants/strings';

import { fetchProductCards } from './product';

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
	const url = `${getApiBaseUrl()}/api/v2/wishlist/create`;
	return fetch(url, opts)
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
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};

export const fetchUserWishlists = userId => dispatch => {
	dispatch(requestUserWishlists({ userId }));
	const url = `${getApiBaseUrl()}/api/v2/wishlist/list-by/user/${userId}`;
	return fetch(url)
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
				dispatch(createWishlist(userId, strings.MY_WISHLIST_SINGULAR));
			}
			return json;
		})
		.then(json => {
			const productIds = json.items.reduce(
				(acc, w) => acc.concat(w.tourGroupIds),
				[],
			);
			return dispatch(
				fetchProductCards({ productIds, useSeatmapPrices: true }),
			);
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			dispatch(decrementAPICount());
			error(err);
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
	const url = `${getApiBaseUrl()}/api/v2/wishlist/${wishlistId}/add`;
	return fetch(url, opts)
		.then(() => {
			dispatch(receiveAddProductsToWishlist({ wishlistId, productIds }));
			dispatch(decrementAPICount());
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};

export const removeProductsFromWishlist =
	(wishlistId, productIds) => dispatch => {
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
		const url = `${getApiBaseUrl()}/api/v2/wishlist/${wishlistId}/remove`;
		return fetch(url, opts)
			.then(() => {
				dispatch(
					receiveRemoveProductsFromWishlist({
						wishlistId,
						productIds,
					}),
				);
				dispatch(decrementAPICount());
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};

export const createAndAddToWishlist = (userId, title, productIds) => dispatch =>
	dispatch(createWishlist(userId, title)).then(json => {
		dispatch(addProductsToWishlist(json.id, productIds));
		return json;
	});

export const requestWishlist =
	(productId, isWishlisted) => (dispatch, getState) => {
		const state = getState();
		const { wishlistStore } = state;
		const user = getUser(state);
		if (user) {
			const userId = user?.customerId.toString();
			const userWishlistIds =
				wishlistStore?.byUserId?.[userId]?.ids || [];
			if (userWishlistIds.length === 1) {
				const wishlistId = userWishlistIds?.[0];
				if (isWishlisted) {
					dispatch(
						removeProductsFromWishlist(wishlistId, [productId]),
					).then(json => {
						notify.show(
							strings.WISHLIST_TOAST_REMOVED_FROM_LIST,
							'success',
							3000,
						);
						return json;
					});
				} else {
					dispatch(
						addProductsToWishlist(wishlistId, [productId]),
					).then(json => {
						notify.show(
							strings.WISHLIST_TOAST_ADDED_TO_LIST,
							'success',
							3000,
						);
						return json;
					});
				}
			} else {
				dispatch(showWishlistModal({ productId }));
			}
		} else {
			dispatch(showWishlistModal({ productId }));
		}
	};
