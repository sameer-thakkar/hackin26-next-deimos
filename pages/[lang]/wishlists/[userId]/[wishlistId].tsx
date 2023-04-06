import React from 'react';

import WishlistPage from 'Containers/desktop/wishlistPage';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { fetchUserWishlists } from 'Thunks/wishlist';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const WishlistPageElements = (props: any) => {
	return PlatformUtils.isDesktop() ? <WishlistPage {...props} /> : null;
};

WishlistPageElements.getInitialProps = async ({ store, req, query }: any) => {
	const { userId } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const getTitle = () => strings.MY_WISHLIST_PLURAL;
	const getCanonicalUrl = ({ params }: any) =>
		`/wishlists/${params.userId}/${params.wishlistId}`;
	const isNoIndex = () => true;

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

export default WishlistPageElements;
