import { wishlistActions } from 'Actions/wishlist';

const initialState = {
	byId: {},
	byUserId: {},
	forModal: { open: false },
	status: {},
};

// @ts-expect-error TS(7006): Parameter 'action' implicitly has an 'any' type.
export const wishlistStore = (state = initialState, action) => {
	switch (action.type) {
		case wishlistActions.RECEIVE_WISHLISTS: {
			const { wishlists } = action;
			const wishlistsById = wishlists.reduce((acc: any, w: any) => {
				const { id, title, userId, createdAt, tourGroupIds } = w;
				return {
					...acc,
					[id.toString()]: {
						title,
						userId: userId.toString(),
						createdAt,
						tourGroupIds: tourGroupIds.map((tgid: any) =>
							tgid.toString(),
						),
					},
				};
			}, {});
			return {
				...state,
				byId: {
					...state.byId,
					wishlistsById,
				},
			};
		}

		case wishlistActions.REQUEST_USER_WISHLISTS: {
			return {
				...state,

				status: {
					...state['status'],
					isFetching: true,
				},
			};
		}
		case wishlistActions.RECEIVE_USER_WISHLISTS: {
			const { wishlistIds, userId } = action;
			const wishlistsByUserId = {
				ids: wishlistIds.map((id: any) => id.toString()),
			};
			return {
				...state,

				status: {
					...state['status'],
					isFetching: false,
				},
				byUserId: {
					...state.byUserId,
					[userId.toString()]: wishlistsByUserId,
				},
			};
		}

		case wishlistActions.REQUEST_CREATE_WISHLIST: {
			return {
				...state,

				status: {
					...state['status'],
					isCreating: true,
				},
			};
		}
		case wishlistActions.RECEIVE_CREATE_WISHLIST: {
			const { createdWishlistId, userId } = action;
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			const { ids: prevIds } = state?.byUserId?.[userId.toString()]
				? // @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
				  // eslint-disable-next-line no-unsafe-optional-chaining
				  state?.byUserId?.[userId?.toString()]
				: { ids: [] };
			const finalIdsList = [createdWishlistId.toString()].concat(prevIds);
			const wishlistsByUserId = {
				ids: finalIdsList,
			};
			return {
				...state,
				status: {
					...state['status'],
					isCreating: false,
				},
				byUserId: {
					...state.byUserId,
					[userId.toString()]: wishlistsByUserId,
				},
			};
		}

		case wishlistActions.REQUEST_ADD_TO_WISHLIST: {
			return {
				...state,
				status: {
					...state.status,
					isAdding: true,
				},
				forModal: {
					...state['forModal'],
					pendingProductId: null,
				},
			};
		}
		case wishlistActions.RECEIVE_ADD_TO_WISHLIST: {
			const { wishlistId: wId, productIds: pIds } = action;
			const wishlistId = wId.toString();
			const productIds = pIds.map((id: any) => id.toString());
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			const prevTourGroupIds = state?.byId?.[wishlistId]?.tourGroupIds;
			const finalTourGroupIds = productIds.concat(prevTourGroupIds);
			return {
				...state,
				byId: {
					...state.byId,
					[wishlistId]: {
						// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
						...state[wishlistId],
						tourGroupIds: {
							finalTourGroupIds,
						},
					},
				},
				status: {
					...state['status'],
					isAdding: false,
				},
			};
		}

		case wishlistActions.REQUEST_REMOVE_FROM_WISHLIST: {
			return {
				...state,
				status: {
					...state.status,
					isRemoving: true,
				},
				forModal: {
					...state['forModal'],
					pendingProductId: null,
				},
			};
		}
		case wishlistActions.RECEIVE_REMOVE_FROM_WISHLIST: {
			const { wishlistId: wId, productIds: pIds } = action;
			const wishlistId = wId.toString();
			const productIds = pIds.map((id: any) => id.toString());
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			const prevTourGroupIds = state?.byId?.[wishlistId]?.tourGroupIds;
			const finalTourGroupIds = prevTourGroupIds.filter(
				(id: any) => productIds.indexOf(id) === -1,
			);
			return {
				...state,
				byId: {
					...state.byId,
					[wishlistId]: {
						// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
						...state[wishlistId],
						tourGroupIds: finalTourGroupIds,
					},
				},
				status: {
					...state['status'],
					isRemoving: false,
				},
			};
		}

		case wishlistActions.SHOW_WISHLIST_MODAL: {
			const { productId } = action;
			return {
				...state,

				forModal: {
					...state['forModal'],
					targetProductId: productId.toString(),
					open: true,
				},
			};
		}

		case wishlistActions.HIDE_WISHLIST_MODAL: {
			return {
				...state,
				forModal: {
					...state['forModal'],
					open: false,
				},
			};
		}

		case wishlistActions.ADD_PENDING_WISHLIST_PRODUCT: {
			const { productId } = action;
			return {
				...state,
				forModal: {
					...state['forModal'],
					pendingProductId: productId.toString(),
				},
			};
		}
		default:
			return state;
	}
};
