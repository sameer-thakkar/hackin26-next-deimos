/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import ReviewsPageDesktop from 'Containers/desktop/reviewsPage';
import ReviewsPageMobile from 'Containers/mobile/reviewsPage';
import {serverFunctions} from 'Containers/common/reviewsPage';

/* Constants */
import { PAGE_TYPES} from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from 'Utils/urlUtils';

/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changePage } from 'Actions/page';


const ReviewsPageElements = (props) => {
    return (
        PlatformUtils.isDesktop() ? <ReviewsPageDesktop {...props} /> : <ReviewsPageMobile {...props} />
    )
};

ReviewsPageElements.getInitialProps = async ({store, query, req}) => {
    const {id, lang = 'en'} = query;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const {isNoIndex, getTitle, getCanonicalUrl, getMetaScript, getMetaDescription} = serverFunctions;
    await store.dispatch(changePage(PAGE_TYPES.REVIEWS));
    await store.dispatch(fetchProduct({ id, lang }));
    await store.dispatch(fetchReviewsByTgid({ tgId: id, limit: 1000 }));
    await store.dispatch(fetchCities());
    return {
        params: query,
        helmetFunctions: {
            title: getTitle({store, params: query}),
            canonicalUrl: getCanonicalUrl({store, params: query}),
            metaDescription: getMetaDescription({store, params: query}),
            isNoIndex: isNoIndex({store, params: query}),
            // scripts: getMetaScript({store, params: query}), // FIX ME
            currentUrl
        }
    }
};

export default ReviewsPageElements;