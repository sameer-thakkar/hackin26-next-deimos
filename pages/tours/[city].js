/* Node Dependencies */
import React from 'react';
import { fromJS } from 'immutable';

/* Components/Containers */
import CategoryPageDesktop from 'Containers/desktop/tourListPage';
import CategoryPageMobile from 'Containers/mobile/tourListPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import {getLocationObjectFromRouter, getCurrentUrl , getLocationObjectFromRouter, getQueryObject, getStringifiedQueryFromObject } from 'Utils/urlUtils';
import { isNoIndex as isNoIndexSuperCategory } from 'Utils/superCategoryPage';
import {
    getAmpUrl,
    getCanonicalUrl,
    getMetaDescription,
    getMetaTags,
    getTitle,
    isNoIndex,
} from 'Utils/tourListPage';
import { redirectTo } from 'Utils/redirectUtils';
import {renderError} from 'Server/errors';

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

CategoryPage.getInitialProps = async ({store, query, pathname, req, asPath, res}) => {
    const categoryId = query.id || query.categoryId;
    const currentUrl = req ? getCurrentUrl(req) : window.location.href;
    const location = getLocationObjectFromRouter(query, pathname, asPath);
    const{href} = location;
    const params = query;
    /* PrePush Server Functions */
    if(categoryId){
        await store.dispatch(
            fetchCategoriesByIdWithDepth({
                categoryId,
                depth: 1,
                lang: params.lang,
            })
        )
    }
    const cityCode = CategoryUtils.getCityCode({ store, location, params });
    const currentBaseUrl = href;
    const currentQuery = fromJS(getQueryObject(location));
    if (categoryId) {
        const category = CategoryUtils.getCategory({
            store,
            location,
            params,
        });
        if (!category){
            renderError(res, 404)
        }
        const categoryTags = category.get('tags').toJS();
        const filteredTags = fromJS(
            (currentQuery.get('tags') || '').split(','),
        )
            .filter(item => categoryTags.indexOf(item) === -1)
            .toJS()
            .join(',');
        const correctQuery =
            filteredTags.length > 0
                ? currentQuery
                    .delete('categoryId')
                    .set('tags', filteredTags)
                : currentQuery.delete('categoryId').delete('tags');
        const correctQueryString = getStringifiedQueryFromObject(
            correctQuery.toJS(),
        );
        const correctBaseUrl = CategoryUtils.getCategoryUrl({
            category,
            paramLang: params.lang,
        });
        const correctUrl = `${CategoryUtils.getCategoryUrl({
            category,
            paramLang: params.lang,
        })}${correctQueryString.length > 0 ? '?' : ''}${correctQueryString}`;
        if (
            currentBaseUrl !== encodeURI(correctBaseUrl) ||
            correctQuery !== currentQuery
        ) {
            redirectTo(res, correctUrl);
        }
    }
    await store.dispatch(fetchCities());
    await store.dispatch(
        fetchCategoriesByCityCodeWithDepth({
            cityCode,
            lang: params.lang,
        }),
    );
    const state = store.getState();
    const citiesMap = StateUtils.getCitiesMap(state);
    if (!citiesMap.get(cityCode))
        renderError(res, 404);

    /* PreRender Server Functions */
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
                // store.dispatch(changeCity({cityCode})),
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
                // store.dispatch(changeCity({cityCode})),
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
            // await store.dispatch(changeCity({cityCode: currentCityCode}));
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
            // await store.dispatch(changeCity({cityCode}));
        }
    }
    return {
        location,
        params,
        helmetFunctions: {
            title: getTitle({store, params: query, location}),
            canonicalUrl: getCanonicalUrl({store, params: query, location}),
            metaDescription: getMetaDescription({store, params: query, location}),
            metaTags: getMetaTags({store, params: query, location}),
            isNoIndex: indexingInfo,
            ampUrl: getAmpUrl({store, params: query, location}),
            currentUrl
        }
    }
};

export default CategoryPage;