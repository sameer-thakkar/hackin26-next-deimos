import moment from 'moment';
//NOTE: Need to import locale here
import 'moment/locale/fr';
import 'moment/locale/es';
import 'moment/locale/de';
import 'moment/locale/it';
import 'moment/locale/pt';
import 'moment/locale/nl';
import 'moment/locale/ja';
import 'moment/locale/ko';
import 'moment/locale/zh-cn';
import 'moment/locale/zh-tw';
import { COOKIE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const initGlobalLocale = ({ lang, cookies }) => {
	let localeCode = lang || cookies.get(COOKIE.CONTENT_LANG);
	if (!localeCode) {
		return;
	}
	// Set lang for react localization
	strings.setLanguage(localeCode);
	// Moment does not recognize zh-hans & zh-hant as locale codes
	if (localeCode === 'zh-hans') {
		localeCode = 'zh-cn';
	} else if (localeCode === 'zh-hant') {
		localeCode = 'zh-tw';
	}
	// Set language from moment JS
	moment.locale(localeCode);
};
