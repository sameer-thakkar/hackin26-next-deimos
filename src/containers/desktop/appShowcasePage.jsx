import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import DownloadSection from 'Components/desktop/downloadSection';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
import { PAGE_TYPES, SEO_META_DESC } from 'Constants/constants';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import Analytics from 'Utils/analytics';
import AppUtils from 'Utils/appUtils';
import { strings } from 'Constants/strings';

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
				<div className='core-column-container'>
					<div className='core-content-section-separator' />
					<FeedSectionHeader title={strings.CT_HEADER} />
					<CityCardList />
				</div>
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

const isNoIndex = () => true;

// fetch cities and categories for header
const preRender = ({ store }) => {
	const { dispatch } = store;
	return Promise.all([
		dispatch(changePage(PAGE_TYPES.APP_SHOWCASE)),
		dispatch(fetchCities()),
	]);
};

const asAppShowcaseServerPage = asDesktopServerPage({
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
