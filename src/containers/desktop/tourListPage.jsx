import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { fetchCategoryFeed } from 'Thunks/feed';
import CategoryUtils from 'Utils/categoryUtils';
import SuperCategoryPage, {
	fetchData as fetchSuperCategoryPageData,
} from './superCategoryPage';
import CategoryPage, {
	fetchData as fetchCategoryPageData,
} from './categoryPage';
import {
	getAmpUrl,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
	isNoIndex,
	mapDispatchToProps,
	mapStateToProps,
	prePush,
} from '../common/tourListPage';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import PageLoader from 'Components/core/common/pageLoader';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import LocalStore from 'Utils/localStoreUtils';
import CustomLandingPage from '../common/customLP';

class TourListPageElements extends React.Component {
	static propTypes = {
		cityCode: PropTypes.string,
		categoryId: PropTypes.string,
		hasSuperCategories: PropTypes.bool.isRequired,
		isSuperCategory: PropTypes.bool.isRequired,
		fetchSuperCategories: PropTypes.func.isRequired,
		fetchCategory: PropTypes.func.isRequired,
		params: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		isBot: PropTypes.bool.isRequired,
	};

	constructor(props, context) {
		super(props, context);
		this.state = { isExitIntentPopupOpen: false };

		const {
			hasSuperCategories,
			fetchSuperCategories,
			fetchCategory,
			cityCode,
			categoryId,
		} = props;
		if (!hasSuperCategories) fetchSuperCategories(cityCode, categoryId);
		if (!cityCode) fetchCategory(cityCode, categoryId);
	}

	componentDidMount() {
		const { categoryId, cookies, params, isBot } = this.props;
		const { lang = 'en' } = params;
		if (
			CategoryUtils.isCustomHtmlExperimentApplicable(
				categoryId,
				cookies,
				lang,
				isBot,
			)
		) {
			this.experimentType = 'CUSTOM_LANDING_PAGE_EXPERIMENT';
			this.variantName = getABTestingVariant(
				this.experimentType,
				cookies,
			);
			LocalStore.write('customHtmlExperimentVariant', this.variantName);
		}
	}

	getPage() {
		const { isSuperCategory, categoryId, cookies, params } = this.props;
		const { lang = 'en' } = params;

		const showCustomLP =
			CategoryUtils.isCustomHtmlApplicable(categoryId, cookies, lang) &&
			this.variantName === 'SHOW';

		if (showCustomLP) {
			return <CustomLandingPage categoryId={categoryId} />;
		}

		return isSuperCategory ? <SuperCategoryPage /> : <CategoryPage />;
	}

	componentName = 'tour-list-page';

	render() {
		const { hasSuperCategories } = this.props;
		return (
			<div>{hasSuperCategories ? this.getPage() : <PageLoader />}</div>
		);
	}
}

const fetchData = pageInfo => {
	const { store, location, params } = pageInfo;
	const { dispatch } = store;
	const categoryId = CategoryUtils.getCategoryId({ store, location, params });
	const categoryDispatch = categoryId
		? dispatch(
				fetchCategoryFeed({ categoryId, depth: 1, lang: params.lang }),
		  )
		: Promise.resolve();
	return categoryDispatch.then(() =>
		CategoryUtils.isSuperCategory({ store, location, params })
			? fetchSuperCategoryPageData(pageInfo)
			: fetchCategoryPageData(pageInfo),
	);
};

export { TourListPageElements };

const asTourListServerPage = asDesktopServerPage({
	getTitle,
	getAmpUrl,
	isNoIndex,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	preRender: fetchData,
	prePush,
});
const connectTourListPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const TourListPage = asTourListServerPage(
	withCookies(withRouter(connectTourListPage(TourListPageElements))),
);

export default TourListPage;
