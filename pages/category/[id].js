/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CategoryPageDesktop from 'Containers/desktop/tourListPage';
import CategoryPageMobile from 'Containers/mobile/tourListPage';
import {
    getAmpUrl,
    getCanonicalUrl,
    getMetaDescription,
    getMetaTags,
    getTitle,
    isNoIndex,
} from 'Containers/common/categoryPage';
import { isNoIndex as isNoIndexSuperCategory } from 'Containers/common/superCategoryPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';

/* Redux Store */
import {fetchCities} from 'Thunks/city';
import {changePage} from 'Actions/page';
import {
    fetchCategoriesByCityCodeWithDepth,
    fetchCategoriesByIdWithDepth,
    fetchCategoryAndProductsByCategoryId
} from 'Thunks/category';
import {fetchProductList} from 'Thunks/productList';
import {changeCity} from 'Actions/city';
import {fetchCategoryFeed} from 'Thunks/feed';

/* Constants */
import {PAGE_TYPES} from 'Constants/constants';

const CategoryPage = (props) => {
    return (
        PlatformUtils.isDesktop() ? <CategoryPageDesktop {...props} /> : <CategoryPageMobile {...props} />
    )
};

CategoryPage.getInitialProps = async ({store, query, pathname, req, asPath}) => {
    const categoryId = query.id || query.categoryId;
    const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
    const location = {
        query,
        pathname,
        search: asPath.indexOf('?') !== -1 ? `?${asPath.split('?')[1]}`: ''
    };
    const params = query;
    const cityCode = CategoryUtils.getCityCode({store, location, params});
    const currentCityCode = CategoryUtils.getCityCode({
        store,
        location,
        params,
    });
    let indexingInfo = isNoIndex({store, params: query, location});
    if (categoryId) {
        if (PlatformUtils.isDesktop()) {
            await store.dispatch(
                fetchCategoryFeed({categoryId, depth: 1, lang: params.lang}),
            );
        } else {
            await store.dispatch(
                fetchCategoriesByIdWithDepth({
                    categoryId,
                    depth: 1,
                    lang: params.lang,
                }),
            )
        }
    }
    const isSuperCategory = CategoryUtils.isSuperCategory({store, location, params});
    if (isSuperCategory) {
        indexingInfo = isNoIndexSuperCategory({store, params: query, location});
        if (PlatformUtils.isDesktop()) {
            Promise.all([
                store.dispatch(changePage(PAGE_TYPES.TOUR_LIST)),
                store.dispatch(changeCity({cityCode})),
                store.dispatch(fetchCities()),
            ]).then(() =>
                store.dispatch(
                    fetchProductList({
                        cityCode,
                        params: CategoryUtils.getApiQuery({store, location, params}),
                        lang: params.lang,
                    }),
                ),
            );
        } else {
            Promise.all([
                store.dispatch(changeCity({cityCode})),
                store.dispatch(fetchCities()),
                store.dispatch(
                    fetchCategoryFeed({categoryId, depth: 1, lang: params.lang}),
                ),
            ]).then(() =>
                store.dispatch(
                    fetchProductList({
                        cityCode,
                        params: CategoryUtils.getParams(
                            StateUtils.getCategory(store.getState(), categoryId),
                        ),
                        lang: params.lang,
                        req,
                    }),
                ),
            );
        }
    } else {
        const queryParams = CategoryUtils.getApiQuery({store, location, params});
        if (PlatformUtils.isDesktop()) {
            await store.dispatch(changePage(PAGE_TYPES.TOUR_LIST));
            await store.dispatch(changeCity({cityCode: currentCityCode}));
            await store.dispatch(
                fetchCategoriesByCityCodeWithDepth({
                    cityCode: currentCityCode,
                    depth: 3,
                    lang: params.lang,
                }),
            );
            await store.dispatch(
                fetchProductList({
                    cityCode: currentCityCode,
                    params: queryParams,
                    limit: 24,
                    lang: params.lang,
                    req,
                })
            );
        } else {
            if (categoryId) {
                await store.dispatch(
                    fetchCategoryAndProductsByCategoryId({
                        categoryId,
                        queryParams,
                        lang: params.lang,
                    }),
                )
            } else {
                await store.dispatch(
                    fetchProductList({
                        cityCode,
                        params: queryParams,
                        lang: params.lang,
                        req,
                    }),
                );
            }
            await store.dispatch(fetchCities());
            await store.dispatch(changePage(PAGE_TYPES.TOUR_LIST));
            await store.dispatch(changeCity({cityCode}));
        }

    }

    return {
        location,
        params,
        helmetFunctions: {
            title: getTitle({store, params: query, location}),
            canonicalUrl: getCanonicalUrl({store, params: query, location}),
            metaDescription: getMetaDescription({store, params: query, location}),
            // metaTags: getMetaTags({store, params: query, location}), // FIX ME
            isNoIndex: indexingInfo,
            ampUrl: getAmpUrl({store, params: query, location}),
            // scripts: getMetaScript({store, params: query, location}), // FIX ME
            currentUrl
        }
    }
};

export default CategoryPage;