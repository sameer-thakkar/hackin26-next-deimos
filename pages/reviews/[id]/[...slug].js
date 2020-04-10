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
import {getCurrentUrl, getLocationObjectFromRouter, getApiCDNBaseUrl} from 'Utils/urlUtils';
import LogUtils from 'Utils/logUtils';

/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changePage } from 'Actions/page';
import {renderError} from 'Server/errors';
import {redirectTo} from 'Utils/redirectUtils';


const ReviewsPageElements = (props) => {
    return (
        PlatformUtils.isDesktop() ? <ReviewsPageDesktop {...props} /> : <ReviewsPageMobile {...props} />
    )
};

ReviewsPageElements.getInitialProps = async ({store, query, req, pathname, asPath, res}) => {
    const {id, lang} = query;
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const {isNoIndex, getTitle, getCanonicalUrl, getMetaScript, getMetaDescription} = serverFunctions;

    /* PrePush Server Functions */
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    const url = `${location.href}${location.search}`;

    const checkForRedirect = await fetch(
        `${getApiCDNBaseUrl({
            state: store.getState(),
        })}/api/v2/tour-group/basic-info/get/id/${id}`,
    )
        .then(response => response.json())
        .then(json => {
            const { city, url: sanitizedUrl } = json;
            store.dispatch(changeCity({ cityCode: city.code }));
            const langPrefix = lang ? `/${lang.toLowerCase()}` : '';
            const computedUrl = `${langPrefix}${sanitizedUrl}${location.search}`.replace(
                '/tour/',
                '/reviews/',
            );
            if (computedUrl !== url) {
                redirectTo(res, computedUrl);
            }
            LogUtils.log(computedUrl, url);
        })
        .catch(err => {
            if (err && err.status === 404) {
                renderError(res, 404);
            }
            renderError(res, 500);
            return err;
        });

    if(checkForRedirect){
        return {};
    }

    /* PreRender Server Functions */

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
            scripts: getMetaScript({store, params: query}),
            currentUrl
        }
    }
};

export default ReviewsPageElements;
