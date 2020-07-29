import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/tourListPage';
import CategoryUtils from 'Utils/categoryUtils';
import PageLoader from 'Components/core/common/pageLoader';
import { SuperCategoryPage } from './superCategoryPage';
import { CategoryPage } from './categoryPage';
import CustomLandingPage from '../desktop/tourListPage';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import LocalStore from 'Utils/localStoreUtils';

class TourListPageElements extends React.Component {
	static propTypes = {
		cityCode: PropTypes.string,
		categoryId: PropTypes.string,
		hasSuperCategories: PropTypes.bool.isRequired,
		isSuperCategory: PropTypes.bool.isRequired,
		fetchSuperCategories: PropTypes.func.isRequired,
		fetchCategory: PropTypes.func.isRequired,
		params: PropTypes.object,
		cookies: PropTypes.object,
		isBot: PropTypes.bool.isRequired,
	};

	constructor(props, context) {
		super(props, context);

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
		const {
			isSuperCategory,
			categoryId,
			cookies,
			params,
			helmetFunctions,
			location,
			prismicCategoryContent,
		} = this.props;
		const { lang = 'en' } = params;

		const showCustomLP =
			CategoryUtils.isCustomHtmlApplicable(categoryId, cookies, lang) &&
			this.variantName === 'SHOW';

		if (showCustomLP) {
			return <CustomLandingPage categoryId={categoryId} />;
		}

		return isSuperCategory ? (
			<SuperCategoryPage
				helmetFunctions={helmetFunctions}
				prismicCategoryContent={prismicCategoryContent}
			/>
		) : (
			<CategoryPage
				helmetFunctions={helmetFunctions}
				location={location}
				params={params}
				prismicCategoryContent={prismicCategoryContent}
			/>
		);
	}

	componentName = 'tour-list-page';

	render() {
		const { hasSuperCategories } = this.props;
		return hasSuperCategories ? this.getPage() : <PageLoader />;
	}
}

const connectTourListPage = connect(mapStateToProps, mapDispatchToProps);
const TourListPage = withCookies(
	withRouter(connectTourListPage(TourListPageElements)),
);

export default TourListPage;
