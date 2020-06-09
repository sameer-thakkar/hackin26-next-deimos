import moment from 'moment';
//NOTE: Need to import locale here
import 'moment/locale/fr';
import 'moment/locale/es';
import 'moment/locale/de';
import 'moment/locale/it';
import 'moment/locale/pt';
import 'moment/locale/nl';
import 'moment/locale/zh-cn';
import 'moment/locale/ja';
import 'moment/locale/ko';
import { COOKIE } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const initGlobalLocale = ({ lang, cookies }) => {
	let globalLang = lang || cookies.get(COOKIE.CONTENT_LANG);
	if (!globalLang) {
		return;
	}
	// Switch to a more specific lang code if chinese
	if (globalLang === 'zh') {
		globalLang = 'zh-cn';
	}
	// Set language from moment JS
	moment.locale(globalLang);
	// Set lang for react localization
	strings.setLanguage(globalLang);
};
