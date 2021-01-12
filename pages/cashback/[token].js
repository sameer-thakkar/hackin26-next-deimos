/* Node Dependencies */
import React from 'react';
import cookie from 'nookies';
import { fromJS } from 'immutable';
/* Components/Containers */
import ReferralPageDesktop from 'Containers/desktop/referralPage';
import ReferralPageMobile from 'Containers/mobile/referralPage';
import { serverFunctions } from 'Containers/common/referralPage';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
/* Redux Store/Thunks */
import { fetchProductList } from 'Thunks/productList';
import { fetchUserDetails } from 'Thunks/user';
import { fetchCities } from 'Thunks/city';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { fetchReferralInformation } from 'Thunks/referral';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { referralStore } from 'Reducers/referral';
import { categoryStore } from 'Reducers/category';
import { productStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';

const ReferralElements = props => {
	return PlatformUtils.isDesktop() ? (
		<ReferralPageDesktop {...props} />
	) : (
		<ReferralPageMobile {...props} />
	);
};

ReferralElements.getInitialProps = async ctx => {
	const { store, query, req, pathname, asPath } = ctx;
	injectReducers(store, reducers);
	const { token, lang = 'en' } = query;
	const location = {
		query,
		pathname,
		search: asPath.indexOf('?') !== -1 ? `?${asPath.split('?')[1]}` : '',
		asPath,
	};
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { isNoIndex, getTitle, getCanonicalUrl } = serverFunctions;
	await store.dispatch(fetchReferralInformation({ req, token }));
	await store.dispatch(fetchCities());
	await store.dispatch(fetchUserDetails({ req, cookies: fromJS(cookies) }));
	await store.dispatch(fetchSuperCategoriesAll({ lang }));
	await store.dispatch(
		fetchProductList({
			cityCode: 'DUBAI',
			params: 'sort-type=POPULARITY',
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'PARIS',
			params: 'sort-type=POPULARITY',
			lang,
			req,
		}),
	);
	await store.dispatch(
		fetchProductList({
			cityCode: 'NEW_YORK',
			params: 'sort-type=POPULARITY',
			lang,
			req,
		}),
	);

	return {
		location,
		params: query,
		helmetFunctions: {
			isNoIndex: isNoIndex(),
			title: getTitle(),
			canonicalUrl: getCanonicalUrl({ params: query }),
			currentUrl,
		},
	};
};

const reducers = {
	referralStore,
	categoryStore,
	productStore,
	productList,
};

export default ReferralElements;
