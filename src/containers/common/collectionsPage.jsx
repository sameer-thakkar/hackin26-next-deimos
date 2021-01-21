import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import { changeCity } from 'Actions/city';
import {
	getApiString,
	getBaseUrl,
	getSEOLanguageLabel,
	getWebPathString,
} from 'Utils/urlUtils';
import { getCategoryUrl } from 'Utils/categoryUtils';
import {
	getCategory,
	getCategoryIdsByCityCode,
	getCategoryMap,
	getCitiesMap,
	getCurrentCity,
	getSuperCategoryIdsByCityCode,
} from 'Utils/stateUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { fetchCities } from 'Thunks/city';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { changePage } from 'Actions/page';
import {
	PAGE_TYPE,
	SEO_INDEXABLE_LANGUAGE_CODES,
	SEO_META_DESC,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
				clickUrl: `${getCategoryUrl({ category })}`,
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
	const categoryIds = getCategoryIdsByCityCode(state, cityCode) || new List();
	const superCategoryIds =
		getSuperCategoryIdsByCityCode(state, cityCode) || new List();
	const categories = categoryIds
		.map(x => getCategory(state, x) || null)
		.filter(x => x !== null);
	const superCategories = superCategoryIds
		.map(x => getCategory(state, x) || null)
		.filter(x => x !== null);
	return {
		citiesMap: getCitiesMap(state),
		categoryMap: getCategoryMap(state),
		categories,
		superCategories,
		superCategoryIds,
		cityCode,
		cityDisplayName,
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode }) {
		dispatch(changePage(PAGE_TYPE.COLLECTION));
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
		? strings.formatString(
				strings.META_DATA.COLLECTIONS.TITLE,
				cityDisplayName,
		  )
		: 'Headout';

const getCityDisplayName = ({ store }) => {
	const currentCityCode = store.getState().getIn(['city', 'currentCityCode']);
	return store
		.getState()
		.getIn(['city', 'citiesMap', currentCityCode, 'displayName']);
};

const getTitle = ({ store }) =>
	CollectionsPageElements.retrieveTitle(getCityDisplayName({ store }));

const getCanonicalUrl = ({ params: { lang = 'en' }, store }) => {
	const urlSlug = getCurrentCity(store.getState()).getIn([
		'urlSlugs',
		getApiString(lang),
	]);
	return `${getBaseUrl()}${urlSlug}`;
};

const getMetaDescription = ({ store }) =>
	strings.formatString(
		strings.META_DATA.GENERIC_COLLECTIONS.DESCRIPTION,
		getCityDisplayName({
			store,
		}),
		SEO_META_DESC,
	);

const isNoIndex = () => true;

const fetchData = ({ store, params }) => {
	const currentCityCode = getSanitizedCityName(params.city);
	return Promise.all([
		store.dispatch(changePage(PAGE_TYPE.COLLECTION)),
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
	const tags = SEO_INDEXABLE_LANGUAGE_CODES.map(lang => {
		return {
			rel: 'alternate',
			hreflang: getSEOLanguageLabel(lang),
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
