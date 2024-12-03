'use client';

import React, { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import type { TCity } from 'app/src/api/city';
import type { TCurrency } from 'app/src/api/currency';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TLanguage } from 'app/src/api/language';
import { useAtomValue } from 'jotai';
import { useHydrateAtoms } from 'jotai/utils';

import { appAtom } from 'State/atoms/app';
import { cityAtom } from 'State/atoms/city';
import { currencyAtom } from 'State/atoms/currency';
import { domainAtom } from 'State/atoms/domain';
import { languageAtom } from 'State/atoms/language';
import { pageUrlSlugsAtom } from 'State/atoms/pageUrlSlugs';
import { userAtom } from 'State/atoms/user';
import { setLanguageCookie } from 'ServerUtils/cookie';
import { setCustomDimensions } from 'Utils/analytics';
import { isServer as checkIsServer } from 'Utils/envUtils';

import { ANALYTICS_PLATFORM, GLOBAL_CITY_CODE } from 'Constants/constants';

type TProps = {
	host: string;
	currentPage: string;
	children: React.ReactNode;
	isMobileFromHeader?: boolean;
	currentCurrency: TCurrency | null;
	currentCity: TCity | null;
	domainConfig: TDomainConfig | null;
	currentLanguage: TLanguage | null;
	isBot: boolean;
	urlSlugsLanguageMap?: Record<string, string> | null;
};

const StateProvider = ({
	host,
	children,
	domainConfig,
	currentCurrency,
	currentPage,
	currentCity,
	currentLanguage,
	isMobileFromHeader,
	isBot,
	urlSlugsLanguageMap = null,
}: TProps) => {
	const path = usePathname();
	const searchParams = useSearchParams();

	const user = useAtomValue(userAtom);

	const isServer = checkIsServer();
	const isMobile = isServer ? !!isMobileFromHeader : window.outerWidth < 768;

	useHydrateAtoms([
		[
			appAtom,
			{
				cityCode: currentCity?.cityCode ?? GLOBAL_CITY_CODE,
				currentPage,
				isMobile,
				isBot,
			},
		],
		[cityAtom, currentCity],
		[domainAtom, domainConfig],
		[languageAtom, currentLanguage],
		[currencyAtom, currentCurrency],
		[pageUrlSlugsAtom, urlSlugsLanguageMap],
	]);

	useEffect(() => {
		const countryDisplayName = currentCity?.country.displayName || '';

		setCustomDimensions({
			platform: isMobile
				? ANALYTICS_PLATFORM.MOBILE
				: ANALYTICS_PLATFORM.DESKTOP,
			isSignedIn: !!user,
			pageId: searchParams?.get('id') || '',
			host,
			path,
			currentPageType: currentPage,
			countryDisplayName,
			currentLanguage: currentLanguage?.code,
			currencyCode: currentCurrency?.code,
			// TODO: add more page specific dimensions
		});
	}, [
		currentCity?.country.displayName,
		currentCurrency?.code,
		currentLanguage?.code,
		currentPage,
		host,
		isMobile,
		path,
		searchParams,
		user,
	]);

	useEffect(() => {
		setLanguageCookie({
			value: currentLanguage?.code || 'en',
			host,
		});
	}, [currentLanguage?.code, host]);

	return <>{children}</>;
};

export default StateProvider;
