import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getSmartLookKey } from 'Utils/keyUtils';
import { COOKIE } from 'Constants/constants';
import { getCurrentPage, isBot } from 'Utils/stateUtils';
import { isDevelopmentEnvironment, isServer } from 'Utils/envUtils';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

class SmartLook extends React.Component {
	static identifyUser(userTraits) {
		if (
			!isServer() &&
			window.smartlook &&
			window.smartlook.identify &&
			userTraits.email &&
			userTraits.userId
		) {
			window.smartlook.identify(userTraits.userId, {
				displayName: userTraits.name,
				email: userTraits.email,
				userTraits,
			});
		}
	}

	static propTypes = {
		cookies: PropTypes.object,
		isBot: PropTypes.bool.isRequired,
		currentPage: PropTypes.string,
	};

	state = {
		initialized: false,
	};

	componentDidMount() {
		this.initializeIfApplicable();
	}

	componentDidUpdate() {
		this.initializeIfApplicable();
	}

	initializeIfApplicable() {
		const { cookies, isBot } = this.props;
		const experimentName = 'USER_RECORDING_SCRIPT_RANDOMIZATION';
		const abTestingVariant = getABTestingVariant(experimentName, cookies);

		// Do not initialize on dev env
		// if (isDevelopmentEnvironment()) return;

		// Only proceed if A/B variant allows
		if (abTestingVariant !== 'LOAD') {
			return;
		}

		// Only proceed if not already initialized.
		if (this.state.initialized) {
			return;
		}

		// Do not proceed forward for bots or display traffic.
		if (isBot || cookies[COOKIE.IS_DISPLAY_TRAFFIC]) {
			return;
		}

		this.initialize();
	}

	initialize() {
		this.setState({ initialized: true });
		const smartLookKey = getSmartLookKey();
		const script = document.createElement('script');
		script.innerHTML = `window.smartlook||(function(d) {var o=smartlook=function(){ o.api.push(arguments)},h=d.getElementsByTagName('head')[0];var c=d.createElement('script');o.api=new Array();c.async=true;c.type='text/javascript';c.charset='utf-8';c.src='https://rec.smartlook.com/recorder.js';h.appendChild(c);})(document);smartlook('init', '${smartLookKey}');`;
		script.type = 'text/javascript';
		document.head.appendChild(script);
	}

	render() {
		return null;
	}
}

const mapStateToProps = (state, _ownProps) => ({
	isBot: isBot(state),
	currentPage: getCurrentPage(state),
});

export default connect(mapStateToProps, null)(SmartLook);
