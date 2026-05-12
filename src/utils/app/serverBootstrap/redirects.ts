import type { TAppDispatch } from 'src/types/app/types';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getProduct } from 'Utils/stateUtils';

import { changeLanguage } from 'Actions/language';

import {
	ACTIVE_LANGUAGE_CODES,
	BARCELONA_PASS_URL,
	BOOKING_FLOW_TOP_LEVEL_ROUTES,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
	QUERY_PARAM,
	SEO_INDEXABLE_LANGUAGE_CODES,
	TGID_INDEPENDENT_BOOKING_FLOW_STAGES,
} from 'Constants/constants';

import { APP_ROUTES } from '../constants';

import type { TAppBootstrapQuery, TLanguageRedirectArgs } from './types';

const escapeRegExp = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const removeLeadingLanguageSegment = (asPath: string, lang: string) => {
	const pathWithoutLang =
		asPath.replace(new RegExp(`^/${escapeRegExp(lang)}(?=/|\\?|$)`), '') ||
		'/';

	return pathWithoutLang.startsWith('?')
		? `/${pathWithoutLang}`
		: pathWithoutLang;
};

export async function handleLanguageRedirects({
	store,
	ctx,
	res,
	location,
	query,
	paramLang,
	cookieLang,
	languageFromUrl,
	isAffiliateTraffic,
	isRewriteFallbackLang,
}: TLanguageRedirectArgs) {
	const dispatch = store.dispatch as TAppDispatch;
	if (
		languageFromUrl &&
		paramLang &&
		hasCanonicalLangInPath(languageFromUrl, paramLang) &&
		!isAffiliateTraffic
	) {
		let [normalizedAsPath, queryParam] = location.asPath?.split('?') ?? [];
		if (queryParam) {
			const queryParamObj = new URLSearchParams(queryParam);
			queryParamObj.delete(QUERY_PARAM.LANGUAGE_CODE);
			queryParam = queryParamObj.toString()
				? `?${queryParamObj.toString()}`
				: '';
		}

		dispatch(changeLanguage({ code: languageFromUrl, context: ctx }));

		return redirectTo(
			res,
			`/${languageFromUrl}/${normalizedAsPath.replace(
				`/${paramLang}/`,
				'',
			)}${queryParam}`,
		);
	}

	if (!paramLang) {
		if (
			cookieLang &&
			ACTIVE_LANGUAGE_CODES.includes(cookieLang) &&
			cookieLang !== DEFAULT_LANGUAGE &&
			!location?.asPath?.includes?.(`/${cookieLang}/`)
		) {
			dispatch(changeLanguage({ code: cookieLang, context: ctx }));
			return redirectTo(res, `/${cookieLang}${location.asPath}`);
		}

		return null;
	}

	if (!isRewriteFallbackLang && ACTIVE_LANGUAGE_CODES.includes(paramLang)) {
		dispatch(changeLanguage({ code: paramLang, context: ctx }));
		const originalLang = query.lang;

		if (
			typeof originalLang === 'string' &&
			originalLang !== paramLang &&
			ACTIVE_LANGUAGE_CODES.includes(paramLang)
		) {
			return redirectTo(
				res,
				location.asPath.replace(`/${originalLang}`, `/${paramLang}`),
			);
		}

		if (
			paramLang === DEFAULT_LANGUAGE &&
			!location.pathname.includes(APP_ROUTES.VOUCHER)
		) {
			return redirectTo(
				res,
				`${location.asPath.replace(`/${paramLang}/`, '/')}`,
			);
		}

		if (
			location.pathname.includes(APP_ROUTES.VOUCHER) &&
			!SEO_INDEXABLE_LANGUAGE_CODES.includes(paramLang)
		) {
			return redirectTo(
				res,
				`${location.asPath.replace(
					`/${paramLang}/`,
					`/${DEFAULT_LANGUAGE}/`,
				)}`,
			);
		}

		return null;
	}

	if (!ACTIVE_LANGUAGE_CODES.includes(paramLang)) {
		const fallbackLang =
			cookieLang && ACTIVE_LANGUAGE_CODES.includes(cookieLang)
				? cookieLang
				: DEFAULT_LANGUAGE;
		const pathWithoutInvalidLang = removeLeadingLanguageSegment(
			location.asPath,
			paramLang,
		);
		const destination =
			fallbackLang === DEFAULT_LANGUAGE
				? pathWithoutInvalidLang
				: `/${fallbackLang}${pathWithoutInvalidLang}`;

		dispatch(changeLanguage({ code: fallbackLang, context: ctx }));
		return redirectTo(res, destination);
	}

	return null;
}

export function handleWhitelabelRedirect({
	host,
	pathname,
	res,
}: {
	host: string;
	pathname: string;
	res: any;
}) {
	if (!isWhitelabel({ host })) {
		return null;
	}

	if (
		BOOKING_FLOW_TOP_LEVEL_ROUTES.some(route =>
			pathname?.includes(`/${route}/`),
		) ||
		TGID_INDEPENDENT_BOOKING_FLOW_STAGES.some(route =>
			pathname?.includes(`/${route}`),
		)
	) {
		return null;
	}

	if (host.startsWith('book.')) {
		return redirectTo(res, `https://${host.replace('book.', 'www.')}`);
	}

	if (host.startsWith('barcelonapass.')) {
		return redirectTo(res, BARCELONA_PASS_URL);
	}

	return null;
}

export function handleAffiliateRedirect({
	host,
	currentPage,
	query,
	res,
	state,
}: {
	host: string;
	currentPage: string;
	query: TAppBootstrapQuery;
	res: any;
	state: Record<string, unknown>;
}) {
	const whitelistedCategoryUrl = getWhitelistedCategoryUrl({ host });
	if (!whitelistedCategoryUrl) {
		return null;
	}

	switch (currentPage) {
		case PAGE_TYPE.EXPERIENCE: {
			const product = getProduct(state, query?.id);
			if (!product) {
				return null;
			}

			const { primaryCollection } = product;
			return primaryCollection?.id !== LTD_COLLECTION_ID
				? redirectTo(res, whitelistedCategoryUrl, 301)
				: null;
		}
		case PAGE_TYPE.COLLECTION:
			return Number(query?.id) !== LTD_COLLECTION_ID
				? redirectTo(res, whitelistedCategoryUrl, 301)
				: null;
		case PAGE_TYPE.CITY:
		case PAGE_TYPE.HOME:
		case PAGE_TYPE.CATEGORY:
		case PAGE_TYPE.SUB_CATEGORY:
			return redirectTo(res, whitelistedCategoryUrl, 301);
		default:
			return null;
	}
}

function hasCanonicalLangInPath(languageFromUrl?: string, langParam?: string) {
	return (
		!!languageFromUrl &&
		!!langParam &&
		languageFromUrl !== langParam &&
		ACTIVE_LANGUAGE_CODES.includes(languageFromUrl)
	);
}
