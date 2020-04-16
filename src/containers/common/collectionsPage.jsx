import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import { changeCity } from 'Actions/city';
import EnvUtils from 'Utils/envUtils';
import { getApiString, getBaseUrl, getWebPathString } from 'Utils/urlUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import { fetchCities } from 'Thunks/city';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { changePage } from 'Actions/page';
import {
	ACTIVE_LANGUAGE_CODES,
	PAGE_TYPES,
	SEO_META_DESC,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';

export class CollectionsPageElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		categories: PropTypes.object,
		superCategories: PropTypes.object,
		cityCode: PropTypes.string.isRequired,
		cityDisplayName: PropTypes.string.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCityChange: PropTypes.func.isRequired,
		categoryMap: PropTypes.instanceOf(Map).isRequired,
	};

	componentDidMount() {
		if (!EnvUtils.isServer()) {
			return;
		}
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.COLLECTION_LIST_SCREEN,
		});
		const { cityCode } = this.props;
		this.props.onMountDispatch({ cityCode });
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps) {
		const { cityCode } = this.props;
		if (prevProps.cityCode !== cityCode) {
			prevProps.onCityChange({ cityCode });
		}
		this.updateDocumentTitle();
	}

	getSidebarTopCollections = () =>
		this.props.superCategories
			.map(category => ({
				displayText: category.get('displayName'),
				clickUrl: `${CategoryUtils.getCategoryUrl({ category })}`,
			}))
			.toArray();

	updateDocumentTitle = () => {
		document.title = this.props.cityDisplayName
			? CollectionsPageElements.retrieveTitle(this.props.cityDisplayName)
			: document.title;
	};
}

export const mapStateToProps = (state, ownProps) => {
	const cityCode = getApiString(ownProps.params.city);
	const cityDisplayName = state.getIn([
		'city',
		'citiesMap',
		cityCode,
		'displayName',
	]);
	const categoryIds =
		StateUtils.getCategoryIdsByCityCode(state, cityCode) || new List();
	const superCategoryIds =
		StateUtils.getSuperCategoryIdsByCityCode(state, cityCode) || new List();
	const categories = categoryIds
		.map(x => StateUtils.getCategory(state, x) || null)
		.filter(x => x !== null);
	const superCategories = superCategoryIds
		.map(x => StateUtils.getCategory(state, x) || null)
		.filter(x => x !== null);
	return {
		citiesMap: state.getIn(['city', 'citiesMap']),
		categoryMap: StateUtils.getCategoryMap(state),
		categories,
		superCategories,
		superCategoryIds,
		cityCode,
		cityDisplayName,
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changePage(PAGE_TYPES.COLLECTIONS));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
	},
	onCityChange({ cityCode }) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(changeCity({ cityCode }));
	},
});

CollectionsPageElements.retrieveTitle = cityDisplayName =>
	cityDisplayName
		? `Top Collections in ${cityDisplayName} | Local Tours & Tickets on Headout`
		: 'Headout';

const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState().getIn(['city', 'currentCityCode']);
	return store
		.getState()
		.getIn(['city', 'citiesMap', currentCityCode, 'displayName']);
};

const getTitle = ({ store }) =>
	CollectionsPageElements.retrieveTitle(getCityDisplayName({ store }));

const getCanonicalUrl = ({ params: { lang, city } }) => {
	const langPrefix = lang && lang.toUpperCase() !== 'EN' ? `/${lang}` : ``;
	return `${getBaseUrl()}${langPrefix}/categories/${getWebPathString(city)}`;
};

const getMetaDescription = ({ store }) =>
	`Explore the best things to do in ${getCityDisplayName({
		store,
	})} with Headout. ${SEO_META_DESC}`;

const isNoIndex = () => true;

const fetchData = ({ store, params }) => {
	const currentCityCode = Gen.getSanitizedCityName(params.city);
	return Promise.all([
		store.dispatch(changePage(PAGE_TYPES.COLLECTIONS)),
		store.dispatch(fetchCities()),
		store.dispatch(changeCity({ cityCode: currentCityCode })),
		store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode: currentCityCode,
				depth: 3,
				lang: params.lang,
			}),
		),
	]);
};

const getMetaTags = ({ params }) => {
	const tags = ACTIVE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: lang.toLowerCase(),
			href: `${getBaseUrl()}${
				lang.toLowerCase() !== 'en' ? `/${lang}` : ``
			}/categories/${getWebPathString(params.city)}`,
		};
	});
	tags.push({
		rel: 'alternate',
		hreflang: 'x-default',
		href: `${getBaseUrl()}/categories/${getWebPathString(params.city)}`,
	});
	return tags;
};

const serverFunctions = {
	isNoIndex,
	getTitle,
	getCanonicalUrl,
	getMetaTags,
	getMetaDescription,
	preRender: fetchData,
};
const connectCollectionsPage = connect(mapStateToProps, mapDispatchToProps);

export default CollectionsPageElements;
export { serverFunctions, connectCollectionsPage };
