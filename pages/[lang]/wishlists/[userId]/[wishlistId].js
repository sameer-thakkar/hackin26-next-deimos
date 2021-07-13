/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import WishlistPage from 'Containers/desktop/wishlistPage';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
import { fetchUserWishlists } from 'Thunks/wishlist';
import { wishlistStore } from 'Reducers/wishlist';
import { userStore } from 'Reducers/user';
import { productList } from 'Reducers/productList';
import { productStore } from 'Reducers/product';
import { injectReducers, withReducers } from 'Store/injectReducers';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const WishlistPageElements = props => {
	return PlatformUtils.isDesktop() ? <WishlistPage {...props} /> : null;
};

WishlistPageElements.getInitialProps = async ({ store, req, query }) => {
	const { userId } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const getTitle = () => strings.MY_WISHLIST_PLURAL;
	const getCanonicalUrl = ({ params }) =>
		`/wishlists/${params.userId}/${params.wishlistId}`;
	const isNoIndex = () => true;

	injectReducers(store, reducers);

	if (PlatformUtils.isDesktop()) {
		await store.dispatch(fetchCities());
		await store.dispatch(changePage(PAGE_TYPE.WISHLIST));
		await store.dispatch(fetchUserWishlists(userId));
	}
	return {
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl({ params: query }),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
		params: query,
	};
};

const reducers = {
	wishlistStore,
	userStore,
	productList,
	productStore,
};

export default withReducers(WishlistPageElements, reducers);
