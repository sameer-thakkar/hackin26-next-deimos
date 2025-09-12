import React from 'react';
import { connect } from 'react-redux';

import { isProductionEnvironment, isServer } from 'Utils/envUtils';
import { getSmartLookKey } from 'Utils/keyUtils';
import { getCurrentPage, getSandboxID, isBot } from 'Utils/stateUtils';

import { getExperiment } from 'Reducers/experiments';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

type SmartLookProps = {
	cookies?: any;
	isBot?: boolean;
	currentPage?: string;
	initializeScript?: boolean;
};

type SmartLookState = any;

class SmartLook extends React.Component<SmartLookProps, SmartLookState> {
	static identifyUser(userTraits: any) {
		if (
			!isServer() &&
			(window as any).smartlook &&
			(window as any).smartlook.identify &&
			userTraits.email &&
			userTraits.userId
		) {
			(window as any)?.smartlook?.identify(userTraits.userId, {
				displayName: userTraits.name,
				email: userTraits.email,
				userTraits,
			});
		}
	}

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
		const { isBot, cookies, initializeScript } = this.props;

		// Only proceed if not already initialized.
		if (this.state.initialized) {
			return;
		}
		// Do not proceed forward for bots or display traffic or not prod env.
		if (
			isBot ||
			cookies?.[COOKIE.IS_DISPLAY_TRAFFIC] ||
			!isProductionEnvironment()
		) {
			return;
		}
		// Only proceed if A/B variant allows
		if (initializeScript) {
			this.initialize();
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

const mapStateToProps = (state: any, _ownProps: any) => ({
	isBot: isBot(state),
	currentPage: getCurrentPage(state),
	hsid: getSandboxID(state),
	initializeScript:
		getExperiment(
			state,
			EXPERIMENT_NAMES.USER_RECORDING_SCRIPT_RANDOMIZATION,
		) === VARIANTS.TREATMENT,
});

export default connect(mapStateToProps, null)(SmartLook);
