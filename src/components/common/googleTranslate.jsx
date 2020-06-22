import React from 'react';
import PropTypes from 'prop-types';
import embedScript from './embedScript';
import { initGlobalLocale } from 'Utils/localizationUtils';

class GoogleTranslateElements extends React.Component {
	static propTypes = {
		children: PropTypes.node,
		paramLang: PropTypes.string,
		location: PropTypes.object.isRequired,
		onLanguageChange: PropTypes.func,
		cookies: PropTypes.object,
	};

	componentDidMount() {
		const { paramLang, cookies } = this.props;
		initGlobalLocale({ lang: paramLang || 'en', cookies });
		if (paramLang === 'en') return;

		if (window.addEventListener) {
			window.addEventListener('load', this.initGoogleTranslate);
		} else {
			window.attachEvent('onload', this.initGoogleTranslate);
		}
	}

	/**
	 * @Note :-
	 * We should not need this. Reasons:-
	 * 1.) We're currently reloading page in case of language change.
	 * 2.) We'll be optimizing languages, this use case doesn't fit there.
	 */
	componentDidUpdate(prevProps) {
		const { cookies, paramLang } = this.props;
		if (prevProps.paramLang !== this.props.paramLang) {
			initGlobalLocale({
				lang: paramLang || 'en',
				cookies,
			});

			if (paramLang === 'en') return;

			window.addEventListener('load', this.initGoogleTranslate);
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
