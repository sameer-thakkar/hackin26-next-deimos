import { useCallback, useMemo } from 'react';
import Router, { useRouter } from 'next/router';
import { getDestinationCurrencyCode } from 'Zustand/slices/cities/utils';
import { getAllCollectionBasicInfos } from 'Zustand/slices/collectionBasicInfo';
import { useZStore } from 'Zustand/ZustandProvider';

import type {
	TCurrencyOption,
	TLanguageOption,
} from '@headout/espeon/components/common/LanguageAndCurrencyPicker';
import { LanguageAndCurrencyPicker } from '@headout/espeon/components/common/LanguageAndCurrencyPicker';

import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getPageDataFromLocation } from 'Utils/appUtils';
import { setCurrencyCookie } from 'Utils/cookieUtils';
import { resolveLang } from 'Utils/localizationUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getLanguages,
	getLocationCurrency,
} from 'Utils/stateUtils';
import { selectCityLookupContext } from 'Utils/zustandUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { changeCurrency } from 'Actions/currency';
import { changeLanguage } from 'Actions/language';

import type { TLocalePickerWrapperProps } from './types';
import {
	buildCurrencyLists,
	buildLanguageOptions,
	getLanguageAsPath,
	getPickerStrings,
} from './utils';

export const LocalePickerWrapper = ({
	variant,
	isOpen,
	onClose,
	defaultActiveTab,
	anchorPosition,
	location: locationProp,
	paramLang,
}: TLocalePickerWrapperProps) => {
	const dispatch = useAppDispatch();
	const router = useRouter();
	const intl = useIntlAdapter();
	const pickerStrings = useMemo(() => getPickerStrings(intl), [intl]);

	const location = useMemo(
		() =>
			locationProp ?? {
				pathname: router.pathname,
				query: router.query,
				asPath: router.asPath,
				href: router.asPath,
			},
		[locationProp, router.pathname, router.asPath, router.query],
	);
	const resolvedParamLang = resolveLang(paramLang ?? router.query?.lang);

	const rawCurrenciesMap = useAppSelector(getCurrenciesMap);
	const locationCurrency = useAppSelector(getLocationCurrency);
	const currentCurrencyCode = useAppSelector(getCurrentCurrency);
	const destinationCurrency = useZStore(getDestinationCurrencyCode);
	const { cities, cityCodes } = useZStore(selectCityLookupContext);
	const collectionBasicInfo = useZStore(getAllCollectionBasicInfos);
	const languageMap = useAppSelector(getLanguages);
	const languageCode = useAppSelector(getCurrentLanguageCode);
	const pageData = useAppSelector(state =>
		getPageDataFromLocation(state, location, {
			cities,
			cityCodes,
			collectionBasicInfo,
		}),
	);
	const urlSlugsLanguageMap = pageData?.urlSlugs;

	const handleLanguageChange = useCallback(
		async (lang: TLanguageOption) => {
			const matchedLanguage = languageMap?.find(
				l => l.code === lang.code,
			);
			const targetCode = matchedLanguage?.code;
			if (!targetCode || targetCode === resolvedParamLang) return;

			onClose();

			dispatch(changeLanguage({ code: targetCode }));

			const newLanguagePath = getLanguageAsPath(
				location,
				urlSlugsLanguageMap,
				resolvedParamLang,
				targetCode,
			);

			// Patch to handle choose alternative screen breaking until it is shifted to zapdos
			if (location?.pathname?.includes?.('/choose-alternative')) {
				window.location.href = newLanguagePath;
			}
			else
				router.replace(newLanguagePath);

			notify.showConfirmation({
				text: intl.formatMessage(
					'SELECTOR_MODAL.LANGUAGE_CHANGE',
					lang.label,
				),
				timeout: 3000,
				position: 'top',
			});
		},
		[
			dispatch,
			intl,
			languageMap,
			location,
			onClose,
			resolvedParamLang,
			urlSlugsLanguageMap,
		],
	);

	const handleCurrencyChange = useCallback(
		(currency: TCurrencyOption) => {
			const rawCode = currency.code.split(' ')[0];
			if (rawCode === currentCurrencyCode) {
				onClose();
				return;
			}

			onClose();
			dispatch(changeCurrency({ currencyCode: rawCode }));
			setCurrencyCookie(rawCode);

			notify.showConfirmation({
				text: intl.formatMessage(
					'SELECTOR_MODAL.CURRENCY_CHANGE',
					rawCode,
				),
				timeout: 3000,
			});

			window.location.reload();
		},
		[currentCurrencyCode, dispatch, intl, onClose],
	);

	const languages: TLanguageOption[] = useMemo(
		() => buildLanguageOptions(languageMap ?? [], languageCode),
		[languageCode, languageMap],
	);

	const { popularCurrencies, moreCurrencies } = useMemo(
		() =>
			buildCurrencyLists({
				rawCurrenciesMap,
				locationCurrency,
				currentCurrencyCode,
				destinationCurrency,
			}),
		[
			currentCurrencyCode,
			destinationCurrency,
			locationCurrency,
			rawCurrenciesMap,
		],
	);

	const pickerProps = {
		variant,
		isOpen,
		onClose,
		languages,
		popularCurrencies,
		moreCurrencies,
		onLanguageChange: handleLanguageChange,
		onCurrencyChange: handleCurrencyChange,
		defaultActiveTab,
		anchorPosition,
		strings: pickerStrings,
	};

	return <LanguageAndCurrencyPicker {...pickerProps} />;
};
