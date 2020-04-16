import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import DownloadSection from 'Components/mobile/downloadSection';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';

class AppShowcasePageElements extends React.Component {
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
			</div>
		);
	}
}

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
});

const AppShowcasePage = connect(mapStateToProps)(AppShowcasePageElements);

export default AppShowcasePage;
