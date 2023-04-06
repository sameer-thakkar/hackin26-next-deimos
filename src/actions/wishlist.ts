export const wishlistActions = {
	// REQUEST_WISHLISTS: 'REQUEST_WISHLISTS',
	RECEIVE_WISHLISTS: 'RECEIVE_WISHLISTS',

	REQUEST_USER_WISHLISTS: 'REQUEST_USER_WISHLISTS',
	RECEIVE_USER_WISHLISTS: 'RECEIVE_USER_WISHLISTS',

	REQUEST_CREATE_WISHLIST: 'REQUEST_CREATE_WISHLIST',
	RECEIVE_CREATE_WISHLIST: 'RECEIVE_CREATE_WISHLIST',

	REQUEST_ADD_TO_WISHLIST: 'REQUEST_ADD_TO_WISHLIST',
	RECEIVE_ADD_TO_WISHLIST: 'RECEIVE_ADD_TO_WISHLIST',

	REQUEST_REMOVE_FROM_WISHLIST: 'REQUEST_REMOVE_FROM_WISHLIST',
	RECEIVE_REMOVE_FROM_WISHLIST: 'RECEIVE_REMOVE_FROM_WISHLIST',

	SHOW_WISHLIST_MODAL: 'SHOW_WISHLIST_MODAL',
	HIDE_WISHLIST_MODAL: 'HIDE_WISHLIST_MODAL',

	ADD_PENDING_WISHLIST_PRODUCT: 'ADD_PENDING_WISHLIST_PRODUCT',
	REMOVE_PENDING_WISHLIST_PRODUCT: 'REMOVE_PENDING_WISHLIST_PRODUCT',
};

// export const requestWishlists = ({wishlistIds}) => ({
// 	wishlistIds,
// 	type: wishlistActions.REQUEST_WISHLISTS,
// });

// @ts-expect-error TS(7031): Binding element 'wishlists' implicitly has an 'any... Remove this comment to see the full error message
export const receiveWishlists = ({ wishlists }) => ({
	wishlists,
	type: wishlistActions.RECEIVE_WISHLISTS,
});

// @ts-expect-error TS(7031): Binding element 'userId' implicitly has an 'any' t... Remove this comment to see the full error message
export const requestUserWishlists = ({ userId }) => ({
	userId,
	type: wishlistActions.REQUEST_USER_WISHLISTS,
});

export const receiveUserWishlists = ({ userId, wishlistIds }: any) => ({
	userId,
	wishlistIds,
	type: wishlistActions.RECEIVE_USER_WISHLISTS,
});

export const requestCreateWishlist = ({ userId, title }: any) => ({
	userId,
	title,
	type: wishlistActions.REQUEST_CREATE_WISHLIST,
});

export const receiveCreateWishlist = ({ userId, createdWishlistId }: any) => ({
	userId,
	createdWishlistId,
	type: wishlistActions.RECEIVE_CREATE_WISHLIST,
});

export const requestAddProductsToWishlist = ({
	wishlistId,
	productIds,
}: any) => ({
	wishlistId,
	productIds,
	type: wishlistActions.REQUEST_ADD_TO_WISHLIST,
});

export const receiveAddProductsToWishlist = ({
	wishlistId,
	productIds,
}: any) => ({
	wishlistId,
	productIds,
	type: wishlistActions.RECEIVE_ADD_TO_WISHLIST,
});

export const requestRemoveProductsFromWishlist = ({
	wishlistId,
	productIds,
}: any) => ({
	wishlistId,
	productIds,
	type: wishlistActions.REQUEST_REMOVE_FROM_WISHLIST,
});

export const receiveRemoveProductsFromWishlist = ({
	wishlistId,
	productIds,
}: any) => ({
	wishlistId,
	productIds,
	type: wishlistActions.RECEIVE_REMOVE_FROM_WISHLIST,
});

// @ts-expect-error TS(7031): Binding element 'productId' implicitly has an 'any... Remove this comment to see the full error message
export const showWishlistModal = ({ productId }) => ({
	productId,
	type: wishlistActions.SHOW_WISHLIST_MODAL,
});

export const hideWishlistModal = () => ({
	type: wishlistActions.HIDE_WISHLIST_MODAL,
});

// @ts-expect-error TS(7031): Binding element 'productId' implicitly has an 'any... Remove this comment to see the full error message
export const addPendingWishlistProduct = ({ productId }) => ({
	productId,
	type: wishlistActions.ADD_PENDING_WISHLIST_PRODUCT,
});
