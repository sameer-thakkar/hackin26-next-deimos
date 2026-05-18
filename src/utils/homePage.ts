import { getLocalizedMetaTags } from 'Utils/localizationUtils';

import {
	GLOBAL_HEADOUT_PICKS_TAG,
	HEADOUT_PICKS_EXPERIENCES,
	PAGE_TYPE,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

import { trackPageView } from './analytics';
import { getProductIdListFromTag } from './stateUtils';
import { getBaseUrl, getSEOLanguageLabel } from './urlUtils';

export const getMetaTags = () => {
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}/` : ``
			}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
		href: getBaseUrl(),
	});
	return tags;
};

export const sendHomePageViewEvent = () => {
	trackPageView({
		pageType: PAGE_TYPE.HOME,
	});
};

export const selectHeadoutPicksProductIds = (state: any) =>
	getProductIdListFromTag(state, GLOBAL_HEADOUT_PICKS_TAG)?.slice(
		0,
		HEADOUT_PICKS_EXPERIENCES,
	);

export const getTitle = ({ lang }: any) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.TITLE');

export const getMetaDescription = ({ lang }: any) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.DESCRIPTION');
