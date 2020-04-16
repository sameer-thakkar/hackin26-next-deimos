import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import DownloadSection from 'Components/desktop/downloadSection';
import StateUtils from 'Utils/stateUtils';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import HelmetUtilities from 'Utils/helmetUtils';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';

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
				<HelmetUtilities {...this.props.helmetFunctions} />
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

const AppShowcasePage = connect(mapStateToProps)(AppShowcasePageElements);

export default AppShowcasePage;
