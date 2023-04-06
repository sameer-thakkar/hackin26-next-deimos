import React from 'react';
import cookie from 'nookies';

import { serverFunctions } from 'Containers/common/referralPage';
import ReferralPageDesktop from 'Containers/desktop/referralPage';
import ReferralPageMobile from 'Containers/mobile/referralPage';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import { fetchReferralInformation } from 'Thunks/referral';
import { fetchUserDetails } from 'Thunks/user';

const ReferralElements = (props: any) => {
	return PlatformUtils.isDesktop() ? (
		<ReferralPageDesktop {...props} />
	) : (
		<ReferralPageMobile {...props} />
	);
};

ReferralElements.getInitialProps = async (ctx: any) => {
	const { store, query, req, pathname, asPath } = ctx;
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
	// @ts-expect-error TS(2345): Argument of type '{ req: any; cookies: { [key: str... Remove this comment to see the full error message
	await store.dispatch(fetchUserDetails({ req, cookies: cookies }));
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

export default ReferralElements;
