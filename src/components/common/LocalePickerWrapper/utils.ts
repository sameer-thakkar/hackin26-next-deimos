import type {
	TCurrencyOption,
	TLanguageAndCurrencyPickerStrings,
	TLanguageOption,
} from '@headout/espeon/components/common/LanguageAndCurrencyPicker';

import { getCurrencySymbolString } from 'Utils/currencyUtils';
import { getCurrencyCodesListFromMap } from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';

import type { TLanguage } from 'ReduxTypes/language';

import { LANGUAGE_SORT_ORDER, TOP_CURRENCIES } from 'Constants/constants';
import { BLOCKED_QUERY_PARAMS } from 'Constants/url';

import type { TBuildCurrencyListsParams } from './types';

export const getPickerStrings = (
	intl: TIntlAdapter,
): TLanguageAndCurrencyPickerStrings => {
	return {
		dialogAriaLabel: 'Language and Currency Picker',
		tabListAriaLabel: 'Picker tabs',
		languageTabLabel: intl.t('LANGUAGE'),
		currencyTabLabel: intl.t('CURRENCY'),
		popularLanguagesHeading: intl.t('LANGUAGE'),
		popularCurrenciesHeading: intl.t('SUGGESTED_FOR_YOU'),
		moreCurrenciesHeading: intl.t('MORE_CURRENCIES'),
		languageGridAriaLabel: intl.t('SELECT_LANGUAGE'),
		currencyGridAriaLabel: intl.t('SELECT_CURRENCY'),
		searchPlaceholder: intl.t('SEARCH_BAR.SEARCH'),
		closeButtonAriaLabel: intl.t('CLOSE'),
		noResultsMessage: intl.t('SEARCH_LIST_PAGE.NO_RESULT_FOUND'),
	};
};

export const getLanguageAsPath = (
	location: { asPath?: string; href?: string } | null,
	urlSlugsLanguageMap: Record<string, string> | undefined,
	targetParamLang: string,
	code: string,
): string => {
	const asPath = location?.asPath || '/';
	const [pathname, rawSearch = ''] = asPath.split('?');
	const searchParams = new URLSearchParams(rawSearch);
	BLOCKED_QUERY_PARAMS.forEach(q => searchParams.delete(q));
	const search = searchParams.toString();
	const pathWithSearch = search ? `${pathname}?${search}` : pathname;

	if (urlSlugsLanguageMap) {
		const urlSlug =
			urlSlugsLanguageMap?.[getApiString(code)] ??
			urlSlugsLanguageMap?.EN;
		if (urlSlug) {
			return search ? `${urlSlug}?${search}` : urlSlug;
		}
	}

	const pathRef = location?.href || asPath;
	const pathHasEnglishLangToken = pathRef.indexOf('/en/') > -1;
	if (targetParamLang === 'en' && code !== 'en' && !pathHasEnglishLangToken) {
		return `/${code}${pathWithSearch}`;
	}

	return pathWithSearch.replace(
		`/${targetParamLang}/`,
		code === 'en' ? '/' : `/${code}/`,
	);
};

export const buildLanguageOptions = (
	languageMap: TLanguage[],
	languageCode: string,
): TLanguageOption[] => {
	return languageMap
		.filter(lang => LANGUAGE_SORT_ORDER.includes(lang.code))
		.sort(
			(a, b) =>
				LANGUAGE_SORT_ORDER.indexOf(a.code) -
				LANGUAGE_SORT_ORDER.indexOf(b.code),
		)
		.map(lang => ({
			displayName: lang.displayName,
			label: lang.name,
			code: lang.code,
			isSelected: lang.code === languageCode,
		}));
};

/** Assembles the ordered list of top currency codes (location → destination → popular), capped at `limit`. */
export const buildTopCurrencyCodes = (
	locationCurrency: string | undefined,
	destinationCurrency: string | undefined,
	limit = 6,
): string[] => {
	const topCodes: string[] = [];

	if (locationCurrency) topCodes.push(locationCurrency);
	if (destinationCurrency && !topCodes.includes(destinationCurrency))
		topCodes.push(destinationCurrency);

	for (const curr of TOP_CURRENCIES) {
		if (topCodes.length >= limit) break;
		if (!topCodes.includes(curr)) topCodes.push(curr);
	}

	return topCodes;
};

export const buildCurrencyLists = ({
	rawCurrenciesMap,
	locationCurrency,
	currentCurrencyCode,
	destinationCurrency,
}: TBuildCurrencyListsParams): {
	popularCurrencies: TCurrencyOption[];
	moreCurrencies: TCurrencyOption[];
} => {
	const currenciesMap = rawCurrenciesMap || {};
	const topCodes = buildTopCurrencyCodes(
		locationCurrency,
		destinationCurrency,
	);
	const topCodesSet = new Set(topCodes);

	const moreCodes = getCurrencyCodesListFromMap(currenciesMap)
		.filter((code: string) => !topCodesSet.has(code))
		.sort((a: string, b: string) => {
			// Push the current currency to the top
			if (a === currentCurrencyCode) return -1;
			if (b === currentCurrencyCode) return 1;
			return 0;
		});

	const mapCode = (code: string): TCurrencyOption | null => {
		const currency = currenciesMap?.[code];
		if (!currency) return null;
		return {
			code: getCurrencySymbolString(code, currency.localSymbol),
			fullName: currency.currencyName,
			isSelected: code === currentCurrencyCode,
		};
	};

	return {
		popularCurrencies: topCodes
			.map(mapCode)
			.filter(Boolean) as TCurrencyOption[],
		moreCurrencies: moreCodes
			.map(mapCode)
			.filter(Boolean) as TCurrencyOption[],
	};
};
