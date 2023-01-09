/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

/* Utilities */
import { getSmartLookKey } from 'Utils/keyUtils';
import { getCurrentPage, getSandboxID, isBot } from 'Utils/stateUtils';
import { isProductionEnvironment, isServer } from 'Utils/envUtils';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

/* Constants */
import { COOKIE } from 'Constants/constants';

class SmartLook extends React.Component {
	static identifyUser(userTraits) {
		if (
			!isServer() &&
			window.smartlook &&
			window.smartlook.identify &&
			userTraits.email &&
			userTraits.userId
		) {
			window?.smartlook?.identify(userTraits.userId, {
				displayName: userTraits.name,
				email: userTraits.email,
				userTraits,
			});
		}
	}

	static propTypes = {
		cookies: PropTypes.object,
		isBot: PropTypes.bool,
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
		const { isBot, hsid, cookies } = this.props;
		// Do not initialize on dev env
		// if (isDevelopmentEnvironment()) return;

		// Only proceed if not already initialized.
		if (this.state.initialized) {
			return;
		}
		// Do not proceed forward for bots or display traffic or not prod env.
		if (
			isBot ||
			cookies?.[COOKIE]?.IS_DISPLAY_TRAFFIC ||
			!isProductionEnvironment()
		) {
			return;
		}
		const updatedHsid = hsid || cookies?.[COOKIE.SANDBOX_ID];
		const experimentName = 'USER_RECORDING_SCRIPT_RANDOMIZATION';
		if (updatedHsid) {
			this.abTestingVariant =
				this.abTestingVariant ||
				getABTestingVariant(
					experimentName,
					{
						[COOKIE.SANDBOX_ID]: updatedHsid,
					},
					true,
				);
			// Only proceed if A/B variant allows
			if (this.abTestingVariant === 'LOAD') {
				this.initialize();
			}
		}
	}

	initialize() {
		this.setState({ initialized: true });
		const smartLookKey = getSmartLookKey();
		const script = document.createElement('script');
		script.innerHTML = `window.smartlook||(function(d) {var o=smartlook=function(){ o.api.push(arguments)},h=d.getElementsByTagName('head')[0];var c=d.createElement('script');o.api=new Array();c.async=true;c.type='text/javascript';c.charset='utf-8';c.src='https://rec.smartlook.com/recorder.js';h.appendChild(c);})(document);smartlook('init', '${smartLookKey}');smartlook('record', { numbers: true });`;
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
	hsid: getSandboxID(state),
});

export default connect(mapStateToProps, null)(SmartLook);
