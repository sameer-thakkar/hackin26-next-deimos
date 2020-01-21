import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import DownloadSection from 'Components/mobile/downloadSection';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { changePage } from 'Actions/page';
import { PAGE_TYPES, SEO_META_DESC } from 'Constants/constants';
import Analytics from 'Utils/analytics';
import AppUtils from 'Utils/appUtils';

class AppShowcasePageElements extends React.PureComponent {
	static propTypes = {
		currentPage: PropTypes.string.isRequired,
	};

	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.APP_SHOWCASE_SCREEN,
		});
	}

	componentName = 'app-showcase-page';

	render() {
		return (
			<div>
				<DownloadSection />
			</div>
		);
	}
}

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
});

// To be called from server end
const getTitle = () => 'Headout on the go - Your City On-Demand';

const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/app`;

const getMetaDescription = () =>
	`Explore the best things to do in your city with Headout on the go. ${SEO_META_DESC}`; // eslint-disable-line max-len

const getMetaTags = () => AppUtils.getAppMetaTags();

// fetch cities and categories for header
const preRender = ({ store }) => {
	const { dispatch } = store;
	return Promise.all([dispatch(changePage(PAGE_TYPES.APP_SHOWCASE))]);
};

const isNoIndex = () => true;

const asAppShowcaseServerPage = asMobileServerPage({
	isNoIndex,
	getTitle,
	getCanonicalUrl,
	getMetaTags,
	getMetaDescription,
	preRender,
});
const createAppShowcasePage = comp =>
	asAppShowcaseServerPage(connect(mapStateToProps)(comp));

const AppShowcasePage = createAppShowcasePage(AppShowcasePageElements);

export default AppShowcasePage;
