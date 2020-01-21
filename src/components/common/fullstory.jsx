import React from 'react';
import PropTypes from 'prop-types';
import cookie from 'nookies';
import { connect } from 'react-redux';
import KeyUtils from 'Utils/keyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { COOKIE, PAGE_TYPES } from 'Constants/constants';
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import LogUtils from 'Utils/logUtils';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

class FullStory extends React.Component {
	static propTypes = {
		isBot: PropTypes.bool.isRequired,
		currentPage: PropTypes.string,
	};

	static identifyUser(userTraits) {
		if (
			!window.FS ||
			!userTraits.email ||
			!userTraits.userId ||
			EnvUtils.isServer()
		) {
			return;
		}
		window.FS.identify(userTraits.userId, {
			displayName: userTraits.name,
			email: userTraits.email,
			userTraits,
		});
	}

	componentDidMount() {
		this.initializeIfApplicable();
	}

	componentDidUpdate() {
		this.initializeIfApplicable();
	}

	shouldFullStoryLoad = () => {
		const experimentName = 'FULLSTORY_RANDOMIZATION';
		return getABTestingVariant(experimentName, cookie) === 'SHOW';
	};

	initializeIfApplicable() {
		const { isBot, currentPage } = this.props;
		if (!this.isFullStoryLoadRequired) {
			return;
		}

		// Only proceed if not already initialized.
		if (this.state && this.state.initialized) {
			return;
		}

		// Do not proceed forward for bots or display traffic.
		if (isBot || cookie.get(COOKIE.IS_DISPLAY_TRAFFIC)) {
			return;
		}

		// Proceed only for select views.
		switch (currentPage) {
			case PAGE_TYPES.BOOKING:
				this.initialize();
				break;
			default:
		}
	}

	initialize() {
		LogUtils.log('Initializing FullStory');

		// Mark component as initialized
		this.setState({ initialized: true });

		// Actual Fullstory initialization
		/* eslint-disable */
		window['_fs_debug'] = false;
		window['_fs_host'] = 'fullstory.com';
		window['_fs_org'] = KeyUtils.getFullStoryKey(
			PlatformUtils.deviceType(),
		);
		window['_fs_namespace'] = 'FS';
		(function(m, n, e, t, l, o, g, y) {
			if (e in m) {
				if (m.console && m.console.log) {
					m.console.log(
						'FullStory namespace conflict. Please set window["_fs_namespace"].',
					);
				}
				return;
			}
			g = m[e] = function(a, b) {
				g.q ? g.q.push([a, b]) : g._api(a, b);
			};
			g.q = [];
			o = n.createElement(t);
			o.defer = 1;
			o.src = 'https://' + _fs_host + '/s/fs.js';
			y = n.getElementsByTagName(t)[0];
			y.parentNode.insertBefore(o, y);
			g.identify = function(i, v) {
				g(l, { uid: i });
				if (v) g(l, v);
			};
			g.setUserVars = function(v) {
				g(l, v);
			};
			g.identifyAccount = function(i, v) {
				o = 'account';
				v = v || {};
				v.acctId = i;
				g(o, v);
			};
			g.clearUserCookie = function(c, d, i) {
				if (
					!c ||
					document.cookie.match('fs_uid=[`;`]*`[`;`]*`[`;`]*`')
				) {
					d = n.domain;
					while (1) {
						n.cookie =
							'fs_uid=;domain=' +
							d +
							';path=/;expires=' +
							new Date(0).toUTCString();
						i = d.indexOf('.');
						if (i < 0) break;
						d = d.slice(i + 1);
					}
				}
			};
		})(window, document, window['_fs_namespace'], 'script', 'user');
		/* eslint-enable */
	}

	isFullStoryLoadRequired = this.shouldFullStoryLoad();

	render() {
		return null;
	}
}

const mapStateToProps = (state, _ownProps) => ({
	isBot: StateUtils.isBot(state),
	currentPage: StateUtils.getCurrentPage(state),
});

export default connect( mapStateToProps, null,)(FullStory);
