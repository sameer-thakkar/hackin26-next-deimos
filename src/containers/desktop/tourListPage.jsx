import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import CategoryUtils from 'Utils/categoryUtils';
import SuperCategoryPage from './superCategoryPage';
import CategoryPage from './categoryPage';
import { mapDispatchToProps, mapStateToProps } from 'Utils/tourListPage';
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
		cookies: PropTypes.object,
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
				location={location}
				params={params}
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
		return (
			<div>{hasSuperCategories ? this.getPage() : <PageLoader />}</div>
		);
	}
}

export { TourListPageElements };

const connectTourListPage = connect(mapStateToProps, mapDispatchToProps);
const TourListPage = withCookies(
	withRouter(connectTourListPage(TourListPageElements)),
);

export default TourListPage;
