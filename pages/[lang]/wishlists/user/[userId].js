/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import UserWishList from 'Containers/desktop/userWishlistPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {changePage} from 'Actions/page';
import {fetchUserWishlists } from 'Thunks/wishlist';

/* Constants */
import {PAGE_TYPES} from 'Constants/constants';

const UserWishListPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <UserWishList  {...props} /> : null
    )
};

UserWishListPage.getInitialProps = async ({store, req, query}) => {
    const {userId} = query;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const getTitle = () => 'Wishlists';
    const getCanonicalUrl = ({ params }) => `/wishlists/user/${params.userId}`;
    const isNoIndex = () => true;

    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
        await store.dispatch(changePage(PAGE_TYPES.USER_WISHLIST));
        await store.dispatch(fetchUserWishlists(userId));
    }
    return {
        helmetFunctions: {
            title: getTitle(),
            canonicalUrl: getCanonicalUrl({params: query}),
            isNoIndex: isNoIndex(),
            currentUrl
        },
        params: query
    }
};

export default UserWishListPage;