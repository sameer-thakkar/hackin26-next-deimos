import React from 'react';
import { renderError } from 'Server/errors';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getApiCDNBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { log } from 'Utils/logUtils';
import { redirectTo } from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changePage } from 'Actions/page';
import dynamic from 'next/dynamic';
import PageLoader from 'Components/common/pageLoader';

/* Components/Containers */
import { serverFunctions } from 'Containers/common/reviewsPage';

const ReviewsPageDesktop = dynamic(
	() => import('Containers/desktop/reviewsPage'),
	{
		loading: () => <PageLoader />,
	},
);
const ReviewsPageMobile = dynamic(
	() => import('Containers/mobile/reviewsPage'),
	{
		loading: () => <PageLoader />,
	},
);

const ReviewsPageElements = props => {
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

export default ReviewsPageElements;
