/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import WishlistPage from 'Containers/desktop/wishlistPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {changePage} from 'Actions/page';
import {fetchUserWishlists } from 'Thunks/wishlist';

/* Constants */
import {PAGE_TYPES} from 'Constants/constants';

const WishlistPageElements = (props) => {
    return (
        PlatformUtils.isDesktop() ? <WishlistPage  {...props} /> : null
    )
};

WishlistPageElements.getInitialProps = async ({store, req, query}) => {
    const {userId} = query;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const getTitle = () => 'My Wishlists';
    const getCanonicalUrl = ({ params }) =>
        `/wishlists/${params.userId}/${params.wishlistId}`;
    const isNoIndex = () => true;

    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
        await store.dispatch(changePage(PAGE_TYPES.WISHLIST));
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

export default WishlistPageElements;