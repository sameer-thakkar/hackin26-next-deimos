import { setCookie } from 'nookies';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
import type { TAppDispatch } from 'src/types/app/types';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import { isValidCityId } from 'Utils/cityUtils';
import { isValidCookieValue } from 'Utils/cookieUtils';
import initCookies from 'Utils/initialiseCookies';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrencyCodesList, getCurrentLanguageCode } from 'Utils/stateUtils';
import { getCurrencyFromUrl, getNakedDomain } from 'Utils/urlUtils';

import { fetchCurrencies } from 'Thunks/currency';
import { fetchGuestCount, getDomainConfig } from 'Thunks/domain';
import { fetchLanguages } from 'Thunks/language';
import { changeCurrency } from 'Actions/currency';
import { setCloudFrontCountry, setUserAgent } from 'Actions/device';
import { changeUserProfileType } from 'Actions/user';

import {
	COOKIE,
	CUSTOM_HEADER,
	FOOTER_CITIES_COUNT,
	HEADER,
	TIME,
	UserProfileTypes,
} from 'Constants/constants';

import { APP_SERVER_BOOTSTRAP_SPANS } from '../constants';

import type { TBootstrapArgs } from './types';

export async function initializeServerRequestContext({
	ctx,
	req,
	parentSpan,
	tracer,
}: Pick<TBootstrapArgs, 'ctx' | 'req' | 'parentSpan' | 'tracer'>) {
	const cookieInitSpan = parentSpan
		? tracer?.startSpan?.(APP_SERVER_BOOTSTRAP_SPANS.INIT_COOKIES, {
				childOf: parentSpan,
		  })
		: null;

	try {
		await initCookies(req, ctx.res, ctx);
	} catch {
		//
	}

	cookieInitSpan?.finish?.();
}

export async function getCommonData({
	host,
	cookies,
	location,
	query,
	req,
	store,
	isAffiliateTraffic: _isAffiliateTraffic,
	isRewriteFallbackLang: _isRewriteFallbackLang,
	paramLang,
	cookieLang: _cookieLang,
	isUABot,
	assignMessages,
	parentSpan,
	tracer,
	userAgent,
	ctx,
	loaders,
	skipCookieCityHydration = false,
}: TBootstrapArgs) {
	const dispatch = store.dispatch as TAppDispatch;
	const currencyFromUrl = getCurrencyFromUrl(location);
	const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
	const countryCodeHeader = req?.headers?.[HEADER.CLOUDFRONT_COUNTRY_CODE];
	const countryCode =
		typeof countryCodeHeader === 'string'
			? countryCodeHeader
			: typeof query.countryCode === 'string'
			? query.countryCode
			: undefined;
	const requestChannelHeader = req?.headers?.[CUSTOM_HEADER.CHANNEL];
	const headerChannel =
		typeof requestChannelHeader === 'string'
			? requestChannelHeader
			: typeof query.channel === 'string'
			? query.channel
			: undefined;
	let cookieChannel = cookies[COOKIE.CURRENT_CHANNEL];
	const isServerRequest = Boolean(req);

	if (headerChannel && cookieChannel !== headerChannel) {
		setCookie(ctx, COOKIE.CURRENT_CHANNEL, headerChannel, {
			expires: new Date(Date.now() + TIME.IN_DAYS * 30),
			path: '/',
			domain: getNakedDomain(host),
		});
		cookieChannel = headerChannel;
	}

	if (countryCode) {
		const cookieCountry = cookies[COOKIE.COUNTRY_CODE];
		if (cookieCountry !== countryCode) {
			setCookie(ctx, COOKIE.COUNTRY_CODE, countryCode);
		}
		dispatch(setCloudFrontCountry(countryCode));
	}

	const deviceType = isServerRequest
		? PlatformUtils.cdnDetectDevice(req)
		: undefined;
	const currentLanguageCode =
		getCurrentLanguageCode(store.getState()) ||
		paramLang ||
		DEFAULT_LANGUAGE;
	const parallelFetchesSpan = parentSpan
		? tracer?.startSpan?.(
				APP_SERVER_BOOTSTRAP_SPANS.PARALLEL_FETCHES_AND_LOCALIZATION,
				{
					childOf: parentSpan,
				},
		  )
		: null;

	const cookieCityCode = cookies?.[COOKIE.CURRENT_CITY_CODE];
	const shouldHydrateCookieCity =
		!skipCookieCityHydration && isValidCookieValue(cookieCityCode);
	const cityPromise = shouldHydrateCookieCity
		? isServerRequest
			? loaders.changeCity({
					cityCode: cookieCityCode,
					language: currentLanguageCode,
					context: ctx,
			  })
			: loaders.changeCity({
					cityCode: cookieCityCode,
					language: currentLanguageCode,
			  })
		: Promise.resolve();

	const queryCityId = query?.cityId;
	const cityDetailByIdPromise =
		isServerRequest && isValidCityId(queryCityId)
			? loaders.loadCityDetailById({
					cityId: queryCityId,
					language: currentLanguageCode,
			  })
			: Promise.resolve();

	const commonDataPromises: Array<PromiseLike<unknown> | unknown> = [
		cityPromise,
		cityDetailByIdPromise,
		loaders.loadCitiesByParams({
			sortType: CITY_SORT_TYPE.FOOTER_CITIES,
			language: currentLanguageCode,
			limit: FOOTER_CITIES_COUNT,
			discoverable: true,
		}),
		assignMessages(parallelFetchesSpan),
	];

	if (isServerRequest) {
		commonDataPromises.push(
			dispatch(getDomainConfig(`https://${host}`)),
			dispatch(fetchGuestCount()),
			dispatch(
				fetchCurrencies({
					cookieCurrency,
					countryCode,
					currencyFromUrl,
					skipLocationBased: isUABot,
					spanContext: parallelFetchesSpan?.context?.(),
				}),
			),
			dispatch(fetchLanguages()),
		);
	}

	await Promise.all(commonDataPromises);
	parallelFetchesSpan?.finish?.();

	if (!isServerRequest) {
		return null;
	}

	const currencyCodesList = getCurrencyCodesList(store.getState());
	const currencyCode =
		(currencyCodesList.includes(currencyFromUrl) && currencyFromUrl) ||
		cookieCurrency;

	if (currencyCodesList.includes(currencyCode)) {
		dispatch(
			changeCurrency({
				currencyCode,
				context: ctx,
			}),
		);
	}

	dispatch(
		changeUserProfileType({
			userProfileType:
				cookies[COOKIE.USER_PROFILE_TYPE] || UserProfileTypes.ANONYMOUS,
		}),
	);
	dispatch(
		setUserAgent({
			userAgent,
			host,
			deviceType,
			countryCode,
			isUABot,
			channel: cookieChannel,
		}),
	);

	return null;
}
