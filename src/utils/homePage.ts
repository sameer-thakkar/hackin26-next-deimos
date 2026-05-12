import { getCurrentCountryCode as getZCurrentCountryCode } from 'Zustand/slices/cities/utils';

import { getLocalizedMetaTags } from 'Utils/localizationUtils';

import { changePage } from 'Actions/page';

import {
	GLOBAL_HEADOUT_PICKS_TAG,
	HEADOUT_PICKS_EXPERIENCES,
	PAGE_TYPE,
	SEO_INDEXABLE_LANGUAGE_CODES,
} from 'Constants/constants';

import { trackPageView } from './analytics';
import {
	getCurrentLanguageCode,
	getHost,
	getProductIdListFromTag,
	getUser,
} from './stateUtils';
import { getBaseUrl, getSEOLanguageLabel } from './urlUtils';

const getOwnPropsZState = (ownProps: any) => ownProps?.zState ?? {};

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

// @ts-expect-error TS(7031): Binding element 'lang' implicitly has an 'any' typ... Remove this comment to see the full error message
const getCanonicalUrl = ({ params: { lang } }) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	return `${getBaseUrl()}${langPrefix}`;
};

const checkIsHomePage = (currentPage: string) => currentPage === PAGE_TYPE.HOME;
export const sendHomePageViewEvent = () => {
	trackPageView({
		pageType: PAGE_TYPE.HOME,
	});
};

const getHomePageCountryCode = (state: any, ownProps: any) =>
	getZCurrentCountryCode(getOwnPropsZState(ownProps)) ??
	state?.deviceStore?.countryCode;

export const getTitle = ({ lang }: any) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.TITLE');

export const getMetaDescription = ({ lang }: any) =>
	getLocalizedMetaTags(lang, 'HOMEPAGE.DESCRIPTION');

export const mapStateToProps = (state: any, ownProps: any) => ({
	user: getUser(state),
	host: getHost(state),
	headoutPicksProductIds: getProductIdListFromTag(
		state,
		GLOBAL_HEADOUT_PICKS_TAG,
	)?.slice(0, HEADOUT_PICKS_EXPERIENCES),
	paramLang: ownProps.params && ownProps.params.lang,
	countryCode: getHomePageCountryCode(state, ownProps),
	languageCode: getCurrentLanguageCode(state),
});

export const mapDispatchToProps = (dispatch: any, _ownProps: any) => ({
	onMountDispatch() {
		// City code reset to null is handled by getInitialProps (server)
		// and ZustandProvider (client — fresh store per route with currentCityCode: null).
		dispatch(changePage(PAGE_TYPE.HOME));
	},
});
