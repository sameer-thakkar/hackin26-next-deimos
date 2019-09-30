import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { browserHistory } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { changeLanguage } from 'Actions/language';
import { ACTIVE_LANGUAGE_CODES, COOKIE } from 'Constants/constants';
import embedScript from './embedScript';
import UrlUtils from 'Utils/urlUtils';
import { initGlobalLocale } from 'Utils/localizationUtils';

class GoogleTranslateElements extends React.Component {
	static propTypes = {
		children: PropTypes.node,
		paramLang: PropTypes.string,
		location: PropTypes.object.isRequired,
		onLanguageChange: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		const { paramLang, cookies, location } = this.props;
		initGlobalLocale({ lang: paramLang || 'en', cookies });
		this.queryLang = UrlUtils.getLanguageFromUrl(location);
		this.ensurePathLangPrefix();

		if (window.addEventListener) {
			window.addEventListener('load', this.initGoogleTranslate);
		} else {
			window.attachEvent('onload', this.initGoogleTranslate);
		}
	}

	componentWillUpdate(nextProps) {
		if (nextProps.paramLang !== this.props.paramLang) {
			initGlobalLocale({
				lang: nextProps.paramLang || 'en',
				cookies: nextProps.cookies,
			});
			this.forceUpdate();
		}
	}

	componentDidUpdate(prevProps) {
		if (prevProps.location !== this.props.location) {
			this.ensurePathLangPrefix();
		}
	}

	initGoogleTranslate = () => {
		/* eslint-disable max-len */
		const scriptString =
			"function googleTranslateElementInit(){new google.translate.TranslateElement({pageLanguage: 'en', layout: google.translate.TranslateElement.InlineLayout.SIMPLE, autoDisplay: true}, 'app');}";
		/* eslint-enable max-len */
		embedScript({
			type: 'text/javascript',
			scriptAsync: false,
			scriptAsString: scriptString,
		});
		embedScript({
			type: 'text/javascript',
			scriptAsync: false,
			scriptSrc:
				'//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit',
		});
	};

	ensurePathLangPrefix = () => {
		const { paramLang, location, cookies, onLanguageChange } = this.props;
		const cookieLang = cookies.get(COOKIE.CONTENT_LANG);
		if (paramLang && !ACTIVE_LANGUAGE_CODES.includes(paramLang)) {
			const sanitizedPathname = location.pathname.replace(
				`/${paramLang}/`,
				'/en/',
			);
			if (window.location) {
				window.location = `${sanitizedPathname}${location.search}`;
			}
		}
		if (paramLang !== cookieLang) {
			if (paramLang && !this.queryLang) {
				onLanguageChange({ code: paramLang, cookies });
			} else if (cookieLang !== 'en' || this.queryLang === 'en') {
				const sanitizedPathname = location.pathname.replace(
					`/${paramLang}/`,
					'/',
				);
				browserHistory.replace(
					`/${cookieLang}${sanitizedPathname}${location.search}`,
				);
			}
		}
	};

	render() {
		const { children } = this.props;
		return <div className='notranslate'>{children}</div>;
	}
}

const mapStateToProps = (_state, _ownProps) => ({});

const mapDispatchToProps = dispatch => ({
	onLanguageChange({ code, cookies }) {
		dispatch(changeLanguage({ code, cookies }));
	},
});

export const GoogleTranslate = withCookies(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(GoogleTranslateElements),
);
