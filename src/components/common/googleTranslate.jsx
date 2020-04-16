import React from 'react';
import PropTypes from 'prop-types';
import embedScript from './embedScript';
import { getLanguageFromUrl } from 'Utils/urlUtils';
import { initGlobalLocale } from 'Utils/localizationUtils';

class GoogleTranslateElements extends React.Component {
	static propTypes = {
		children: PropTypes.node,
		paramLang: PropTypes.string,
		location: PropTypes.object.isRequired,
		onLanguageChange: PropTypes.func.isRequired,
		cookies: PropTypes.object,
	};

	componentDidMount() {
		const { paramLang, location, cookies } = this.props;
		initGlobalLocale({ lang: paramLang || 'en', cookies });
		this.queryLang = getLanguageFromUrl(location);

		if (window.addEventListener) {
			window.addEventListener('load', this.initGoogleTranslate);
		} else {
			window.attachEvent('onload', this.initGoogleTranslate);
		}
	}

	componentWillUpdate(nextProps) {
		const { cookies } = this.props;
		if (nextProps.paramLang !== this.props.paramLang) {
			initGlobalLocale({
				lang: nextProps.paramLang || 'en',
				cookies,
			});
			this.forceUpdate();
		}
	}

	initGoogleTranslate = () => {
		const scriptString =
			"function googleTranslateElementInit(){new google.translate.TranslateElement({pageLanguage: 'en', layout: google.translate.TranslateElement.InlineLayout.SIMPLE, autoDisplay: true}, 'app');}";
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

	render() {
		const { children } = this.props;
		return <div className='notranslate'>{children}</div>;
	}
}

export const GoogleTranslate = GoogleTranslateElements;
