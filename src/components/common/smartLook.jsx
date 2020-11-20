import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getSmartLookKey } from 'Utils/keyUtils';
import { COOKIE, PAGE_TYPE } from 'Constants/constants';
import { getCurrentPage, isBot } from 'Utils/stateUtils';
import { isServer } from 'Utils/envUtils';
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
		const { cookies, isBot, currentPage } = this.props;
		const experimentName = 'USER_RECORDING_SCRIPT_RANDOMIZATION';
		const abTestingVariant = getABTestingVariant(experimentName, cookies);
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

		// Proceed only for select views.
		switch (currentPage) {
			case PAGE_TYPE.BOOKING:
				this.initialize();
				break;
			default:
		}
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
