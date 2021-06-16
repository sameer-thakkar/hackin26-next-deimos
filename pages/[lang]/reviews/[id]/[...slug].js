/* Node Dependencies */
import React from 'react';
import { strings } from 'Constants/strings';
/* Components/Containers */
import ReviewsPageDesktopRevamped from 'Containers/desktop/revamp/reviewsPageRevamped';
import ReviewsPageMobileRevamped from 'Containers/mobile/revamp/reviewsPageRevamped';
import { serverFunctions } from 'Containers/common/reviewsPage';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getApiCDNBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { log } from 'Utils/logUtils';
/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changePage } from 'Actions/page';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import { productStore } from 'Reducers/product';
import { reviewStore } from 'Reducers/review';
import { pricingStore } from 'Reducers/pricing';
import { discountedFutures } from 'Reducers/discountedFutures';
import { injectReducers, withReducers } from 'Store/injectReducers';

const ReviewsPageElements = props => {
	return PlatformUtils.isDesktop() ? (
		<ReviewsPageDesktopRevamped {...props} />
	) : (
		<ReviewsPageDesktopRevamped {...props} />
	);
};

ReviewsPageElements.getInitialProps = async ({
	store,
	query,
	req,
	pathname,
	asPath,
	res,
	localizedStrings,
}) => {
	const { id, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const {
		isNoIndex,
		getTitle,
		getCanonicalUrl,
		getMetaScript,
		getMetaDescription,
	} = serverFunctions;

	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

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
			const langPrefix =
				lang && lang !== 'EN' ? `/${lang.toLowerCase()}` : '';
			const computedUrl = `${langPrefix}${sanitizedUrl}/${location.search}`.replace(
				'/tour/',
				'/reviews/',
			);
			if (computedUrl !== url) {
				redirectTo(res, computedUrl);
			}
			log(computedUrl, url);
		})
		.catch(err => {
			if (err && err.status === 404) {
				return renderError(res, 404);
			}
			renderError(res, 500);
			return err;
		});

	if (checkForRedirect) {
		return {};
	}

	/* PreRender Server Functions */

	await store.dispatch(changePage(PAGE_TYPE.REVIEWS));
	await store.dispatch(fetchProduct({ id, lang }));
	await store.dispatch(fetchReviewsByTgid({ tgId: id, limit: 1000 }));
	await store.dispatch(fetchCities());
	return {
		params: query,
		helmetFunctions: {
			title: getTitle({ store, params: query }),
			canonicalUrl: getCanonicalUrl({ store, params: query }),
			metaDescription: getMetaDescription({ store, params: query }),
			isNoIndex: isNoIndex({ store, params: query }),
			scripts: getMetaScript({ store, params: query }),
			currentUrl,
		},
	};
};

const reducers = {
	productStore,
	reviewStore,
	pricingStore,
	discountedFutures,
};

export default withReducers(ReviewsPageElements, reducers);
