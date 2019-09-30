import { fromJS, List, Map } from 'immutable';
import { WishlistById, WishlistByUserId, WishlistStore } from 'Models/wishlist';
import { wishlistActions } from 'Actions/wishlist';

const initialState = new WishlistStore({
	byId: fromJS({}),
	byUserId: fromJS({}),
	forModal: fromJS({ open: false }),
	status: fromJS({}),
});

export const wishlistStore = (state = initialState, action) => {
	switch (action.type) {
		case wishlistActions.RECEIVE_WISHLISTS: {
			const { wishlists } = action;
			const wishlistsById = wishlists.reduce((acc, w) => {
				const { id, title, userId, createdAt, tourGroupIds } = w;
				return acc.set(
					id.toString(),
					new WishlistById(
						fromJS({
							title,
							userId: userId.toString(),
							createdAt,
							tourGroupIds: tourGroupIds.map(tgid =>
								tgid.toString(),
							),
						}),
					),
				);
			}, new Map({}));
			return state.mergeIn(['byId'], wishlistsById);
		}

		case wishlistActions.REQUEST_USER_WISHLISTS: {
			return state.setIn(['status', 'isFetching'], true);
		}
		case wishlistActions.RECEIVE_USER_WISHLISTS: {
			const { wishlistIds, userId } = action;
			const keyPath = ['byUserId', userId.toString()];
			const wishlistsByUserId = new WishlistByUserId(
				fromJS({
					ids: wishlistIds.map(id => id.toString()),
				}),
			);
			return state
				.setIn(['status', 'isFetching'], false)
				.setIn(keyPath, wishlistsByUserId);
		}

		case wishlistActions.REQUEST_CREATE_WISHLIST: {
			return state.setIn(['status', 'isCreating'], true);
		}
		case wishlistActions.RECEIVE_CREATE_WISHLIST: {
			const { createdWishlistId, userId } = action;
			const keyPath = ['byUserId', userId.toString()];
			const { ids: prevIds } = state.hasIn(keyPath)
				? state.getIn(keyPath).toJS()
				: { ids: [] };
			const finalIdsList = [createdWishlistId.toString()].concat(prevIds);
			const wishlistsByUserId = new WishlistByUserId(
				fromJS({
					ids: finalIdsList,
				}),
			);
			return state
				.setIn(['status', 'isCreating'], false)
				.setIn(keyPath, wishlistsByUserId);
		}

		case wishlistActions.REQUEST_ADD_TO_WISHLIST: {
			return state
				.setIn(['forModal', 'pendingProductId'], null)
				.setIn(['status', 'isAdding'], true);
		}
		case wishlistActions.RECEIVE_ADD_TO_WISHLIST: {
			const { wishlistId: wId, productIds: pIds } = action;
			const wishlistId = wId.toString();
			const productIds = pIds.map(id => id.toString());
			const prevTourGroupIds = state.getIn([
				'byId',
				wishlistId,
				'tourGroupIds',
			]);
			const finalTourGroupIds = new List(productIds).concat(
				prevTourGroupIds,
			);
			return state
				.setIn(['status', 'isAdding'], false)
				.setIn(['byId', wishlistId, 'tourGroupIds'], finalTourGroupIds);
		}

		case wishlistActions.REQUEST_REMOVE_FROM_WISHLIST: {
			return state
				.setIn(['forModal', 'pendingProductId'], null)
				.setIn(['status', 'isRemoving'], true);
		}
		case wishlistActions.RECEIVE_REMOVE_FROM_WISHLIST: {
			const { wishlistId: wId, productIds: pIds } = action;
			const wishlistId = wId.toString();
			const productIds = pIds.map(id => id.toString());
			const prevTourGroupIds = state.getIn([
				'byId',
				wishlistId,
				'tourGroupIds',
			]);
			const finalTourGroupIds = prevTourGroupIds.filter(
				id => productIds.indexOf(id) === -1,
			);
			return state
				.setIn(['status', 'isRemoving'], false)
				.setIn(['byId', wishlistId, 'tourGroupIds'], finalTourGroupIds);
		}

		case wishlistActions.SHOW_WISHLIST_MODAL: {
			const { productId } = action;
			return state
				.setIn(['forModal', 'targetProductId'], productId.toString())
				.setIn(['forModal', 'open'], true);
		}

		case wishlistActions.HIDE_WISHLIST_MODAL: {
			return state.setIn(['forModal', 'open'], false);
		}

		case wishlistActions.ADD_PENDING_WISHLIST_PRODUCT: {
			const { productId } = action;
			return state.setIn(
				['forModal', 'pendingProductId'],
				productId.toString(),
			);
		}

		default:
			return state;
	}
};
