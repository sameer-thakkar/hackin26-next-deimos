/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import ProductPageDesktop from 'Containers/desktop/productPage'
import ProductPageMobile from 'Containers/mobile/productPage'
import ProductPageBase, {
    connectProductPage,
} from 'Containers/common/productPage';
import embedScript from 'Components/common/embedScript';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import ProductUtils from 'Utils/productUtils';
import {getLocationObjectFromRouter , getCurrentUrl, getApiCDNBaseUrl, isNumericProductId, getBookingLandingStageUrl} from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import {renderError} from 'Server/errors';
import {redirectTo} from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import {changePage} from 'Actions/page';
import {resetBookingStore} from 'Actions/booking';
import {fetchProduct} from 'Thunks/product';
import {fetchSimilarProducts} from 'Thunks/similarProducts';
import {fetchSlots} from 'Thunks/slots';
import {fetchReviewsByTgid, FILTER_TYPE as REVIEW_FILTER_TYPE} from 'Thunks/review';
import {fetchCities} from 'Thunks/city';
import {changeCity} from 'Actions/city';

/* Constants */
import {PAGE_TYPES, TOUR_TYPE, } from 'Constants/constants';

class ProductPageElements extends ProductPageBase {

    componentDidMount() {
        super.componentDidMount();
    }

    componentDidUpdate(prevProps, prevState) {
        super.componentDidUpdate(prevProps, prevState);
    }

    render() {
        return (
            PlatformUtils.isDesktop() ? <ProductPageDesktop {...this.props}/> : <ProductPageMobile {...this.props}/>
        )
    }
}

ProductPageElements.getMetaScript = ({product, lang, slots, isServer}) => {
    const schemaMetaData = ProductUtils.getSiteMapMetaData({
        product,
        lang,
        slots,
    });
    return embedScript({
        id: 'productPageSchemaScript',
        type: 'application/ld+json',
        scriptAsString: JSON.stringify(schemaMetaData),
        isServer,
    });
};

ProductPageElements.getInitialProps = async ({store, query, req, pathname, asPath, res}) => {
    const {id, lang} = query;
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    const url = `${location.href}${location.search}`;
    if (!isNumericProductId(id)) {
        renderError(res, 404);
    }

    /* PrePush Server Functions */
    const checkForRedirect = await fetch(
        `${getApiCDNBaseUrl({
            state: store.getState(),
        })}/api/v2/tour-group/basic-info/get/id/${id}`,
    )
        .then(response => response.json())
        .then(json => {
            const {city, allTags, url: sanitizedUrl} = json;
            store.dispatch(changeCity({cityCode: city.code}));
            const isOneTimeEvent = allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1;
            if (isOneTimeEvent) {
                const computedUrl = `${getBookingLandingStageUrl(
                    sanitizedUrl,
                )}${location.search}`;
                redirectTo(res, computedUrl);
            }
            const langParam = lang ? `/${lang.toLowerCase()}` : '';
            const computedUrl = `${langParam}${sanitizedUrl}${location.search}`;
            if (computedUrl === url) {
                return Promise.resolve();
            }
            if (computedUrl !== url) {
                redirectTo(res, computedUrl);
            }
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

    await store.dispatch(fetchCities());
    await store.dispatch(changePage(PAGE_TYPES.PRODUCT));
    await store.dispatch(resetBookingStore({id}));
    await store.dispatch(fetchProduct({id, lang, req}));
    await store.dispatch(
        fetchSimilarProducts({id, lang, req}),
    );
    await store.dispatch(fetchSlots({id, forDays: 10}));
    await store.dispatch(fetchReviewsByTgid({tgId: id, limit: 10}));
    await store.dispatch(
        fetchReviewsByTgid({
            tgId: id,
            filterType: REVIEW_FILTER_TYPE.TOP,
        }),
    );

    const getTitle = ({store, params}) =>
        ProductUtils.getProductPageTitle(
            StateUtils.getProduct(store.getState(), params.id),
        );
    const getAmpUrl = ({store, params}) =>
        ProductUtils.getCanonicalURL({
            product: StateUtils.getProduct(store.getState(), params.id),
            paramLang: params.lang,
            isAmp: true,
        });

    const getCanonicalUrl = ({store, params}) =>
        ProductUtils.getCanonicalURL({
            product: StateUtils.getProduct(store.getState(), params.id),
            paramLang: params.lang,
        });

    const getMetaDescription = ({store, params}) =>
        ProductUtils.getProductMetaDescription(
            StateUtils.getProduct(store.getState(), params.id),
        );

    const isNoIndex = ({store, params}) =>
        ProductUtils.isNoIndex({
            product: StateUtils.getProduct(store.getState(), params.id),
            paramLang: params.lang,
        });

    const getMetaTags = ({store, params}) =>
        ProductUtils.getProductMetaTags({
            product: StateUtils.getProduct(store.getState(), params.id),
            isAmp: false,
        });

    const getMetaScript = ({store, params}) => {
        const state = store.getState();
        const product = StateUtils.getProduct(state, params.id);
        const slots = StateUtils.getSlots(state, params.id);
        const currentCityCode = state.getIn(['city', 'currentCityCode']);
        const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
        if (!product || !currentCity) {
            return null;
        }
        return ProductPageElements.getMetaScript({
            product,
            lang: params.lang,
            slots,
            isServer: true,
        });
    };

    return {
        id,
        lang: lang || 'en',
        query,
        helmetFunctions: {
            title: getTitle({store, params: query}),
            canonicalUrl: getCanonicalUrl({store, params: query}),
            metaDescription: getMetaDescription({store, params: query}),
            metaTagString: getMetaTags({store, params: query}),
            isNoIndex: isNoIndex({store, params: query}),
            ampUrl: getAmpUrl({store, params: query}),
            scripts: getMetaScript({store, params: query}),
            currentUrl
        }
    };
};

const ProductPage = connectProductPage(ProductPageElements);

export default ProductPage;
