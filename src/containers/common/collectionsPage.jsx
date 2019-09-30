import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { Cookies } from 'react-cookie';
import { changeCity } from 'Actions/city';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import Gen from 'Utils/gen';
import { fetchCities } from 'Thunks/city';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { changePage } from 'Actions/page';
import { PAGE_TYPES, SEO_META_DESC } from 'Constants/constants';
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
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		if (!EnvUtils.isServer()) {
			return;
		}
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.COLLECTION_LIST_SCREEN,
		});
		const { cityCode, cookies } = this.props;
		this.props.onMountDispatch({ cityCode, cookies });
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps) {
		const { cityCode, cookies } = this.props;
		if (prevProps.cityCode !== cityCode) {
			prevProps.onCityChange({ cityCode, cookies });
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
	const cityCode = UrlUtils.getApiString(ownProps.params.city);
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
		categories,
		superCategories,
		superCategoryIds,
		cityCode,
		cityDisplayName,
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode, cookies }) {
		dispatch(changePage(PAGE_TYPES.COLLECTIONS));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(changeCity({ cityCode, cookies }));
	},
	onCityChange({ cityCode, cookies }) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(changeCity({ cityCode, cookies }));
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

const getCanonicalUrl = ({ params }) =>
	`${UrlUtils.getBaseUrl()}/categories/${UrlUtils.getWebPathString(
		params.city,
	)}`;

const getMetaDescription = ({ store }) =>
	`Explore the best things to do in ${getCityDisplayName({
		store,
	})} with Headout. ${SEO_META_DESC}`; // eslint-disable-line max-len

const isNoIndex = () => true;

const fetchData = ({ store, params, cookies }) => {
	const currentCityCode = Gen.getSanitizedCityName(params.city);
	return Promise.all([
		store.dispatch(changePage(PAGE_TYPES.COLLECTIONS)),
		store.dispatch(fetchCities()),
		store.dispatch(changeCity({ cityCode: currentCityCode, cookies })),
		store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode: currentCityCode,
				depth: 3,
				lang: params.lang,
			}),
		),
	]);
};

const serverFunctions = {
	isNoIndex,
	getTitle,
	getCanonicalUrl,
	getMetaDescription,
	preRender: fetchData,
};
const connectCollectionsPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);

export default CollectionsPageElements;
export { serverFunctions, connectCollectionsPage };
