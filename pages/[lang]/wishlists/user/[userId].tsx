import React from 'react';

import UserWishList from 'Containers/desktop/userWishlistPage';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { fetchUserWishlists } from 'Thunks/wishlist';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const UserWishListPage = (props: any) => {
	return PlatformUtils.isDesktop() ? <UserWishList {...props} /> : null;
};

UserWishListPage.getInitialProps = async ({ store, req, query }: any) => {
	const { userId } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const getTitle = () => 'Wishlists';
	const getCanonicalUrl = ({ params }: any) =>
		`/wishlists/user/${params.userId}`;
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

export default UserWishListPage;
