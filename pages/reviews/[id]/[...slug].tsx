import React from 'react';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import { serverFunctions } from 'Containers/common/reviewsPage';

import { HoBrandAnimation } from 'Components/common/brandLoader';
import PageLoader from 'Components/common/pageLoader';

import { log } from 'Utils/logUtils';
import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getApiCDNBaseUrlV2,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const ReviewsPageDesktop = dynamic(
	() => import('Containers/desktop/reviewsPage'),
	{
		loading: () => <HoBrandAnimation />,
	},
);
const ReviewsPageMobile = dynamic(
	() => import('Containers/mobile/reviewsPage'),
	{
		loading: () => <HoBrandAnimation />,
	},
);

const ReviewsPageElements = (props: any) => {
	return PlatformUtils.isDesktop() ? (
		<ReviewsPageDesktop {...props} />
	) : (
		<ReviewsPageMobile {...props} />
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
}: any) => {
	const { id, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const { getTitle, getMetaScript, getMetaDescription } = serverFunctions;
	/* PrePush Server Functions */
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const url = `${location.href}${location.search}`;

	const checkForRedirect = await fetch(
		`${getApiCDNBaseUrlV2({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { city, url: sanitizedUrl } = json;
			store.dispatch(changeCity({ cityCode: city.code }));
			const langPrefix =
				lang && lang !== 'EN' ? `/${lang.toLowerCase()}` : '';
			const computedUrl =
				`${langPrefix}${sanitizedUrl}/${location.search}`.replace(
					'/tour/',
					'/reviews/',
				);
			if (computedUrl !== url) {
				return redirectTo(res, computedUrl);
			}
			log(computedUrl, url);
		})
		.catch(err => {
			if (err && err.status === 404) {
				return renderError(res, 404);
			}
			return renderError(res, 500);
		});

	if (checkForRedirect) {
		return {};
	}

	/* PreRender Server Functions */
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await store.dispatch(changePage(PAGE_TYPE.REVIEW));
	await store.dispatch(
		fetchProduct({ id, lang, message: `reviews page - server - ${url}` }),
	);
	await store.dispatch(
		fetchReviewsByTgid({ tgId: id.toString(), lang, limit: 1000 }),
	);
	await store.dispatch(fetchCities());
	return {
		params: query,
		helmetFunctions: {
			title: getTitle({ store, params: query }),
			removeCanonical: true,
			metaDescription: getMetaDescription({ store, params: query }),
			isNoIndex: true,
			scripts: [getMetaScript({ store, params: query })],
			currentUrl,
		},
	};
};

export default ReviewsPageElements;
