/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import AppShowCaseDesktop from 'Containers/desktop/appShowcasePage';
import AppShowCaseMobile from 'Containers/mobile/appShowcasePage';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getBaseUrl, getCurrentUrl } from 'Utils/urlUtils';
import { getAppMetaTags } from 'Utils/appUtils';
/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
/* Constants */
import { PAGE_TYPE, SEO_META_DESC } from 'Constants/constants';
import { strings } from 'Constants/strings';

const AppShowCasePage = props => {
	return PlatformUtils.isDesktop() ? (
		<AppShowCaseDesktop {...props} />
	) : (
		<AppShowCaseMobile {...props} />
	);
};

AppShowCasePage.getInitialProps = async ({ store, req, localizedStrings }) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const getTitle = () => 'Headout on the go - Your City On-Demand';
	const getCanonicalUrl = () => `${getBaseUrl()}/app`;
	const getMetaDescription = () =>
		`Explore the best things to do in your city with Headout on the go. ${SEO_META_DESC}`; // eslint-disable-line max-len
	const getMetaTags = () => getAppMetaTags();
	const isNoIndex = () => true;

	await store.dispatch(changePage(PAGE_TYPE.APP_SHOWCASE));

	if (PlatformUtils.isDesktop()) {
		await store.dispatch(fetchCities());
	}

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	return {
		helmetFunctions: {
			title: getTitle(),
			canonicalUrl: getCanonicalUrl(),
			metaDescription: getMetaDescription(),
			metaDescriptionTags: getMetaTags(),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

export default AppShowCasePage;
