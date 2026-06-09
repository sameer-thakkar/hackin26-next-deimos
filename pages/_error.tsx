import React, { useEffect, useRef } from 'react';
import cookie from 'nookies';
import { CITY_SORT_TYPE } from 'Services/city/fetchCitiesByParams';
import { useZStore } from 'Zustand/ZustandProvider';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import DesktopError from 'Containers/desktop/error';
import DesktopNotFound from 'Containers/desktop/notFound';
import MobileError from 'Containers/mobile/error';
import MobileNotFound from 'Containers/mobile/notFound';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { sendException } from 'Utils/coralogix/log';
import { isProductionEnvironment } from 'Utils/envUtils';
import { getFirstValidLocale } from 'Utils/localizationUtils';
import { getLoggableError } from 'Utils/logUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { loadMessages } from 'I18n/loadMessages';

import { changePage } from 'Actions/page';

import {
	COOKIE,
	DEVICE_TYPE,
	ERROR_LOG_TAGS,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
	TOP_DESTINATIONS_COUNT,
} from 'Constants/constants';

const ErrorPage = (props: any) => {
	const { statusCode, err, error, deviceType } = props;
	const dispatch = useAppDispatch();
	const hasLoggedRef = useRef(false);
	const loadCitiesByParams = useZStore(s => s.loadCitiesByParams);
	const language = useAppSelector(getCurrentLanguageCode) ?? 'en';

	useEffect(() => {
		dispatch(changePage(PAGE_TYPE.ERROR));

		// Skip logging if this is a 404
		if (statusCode === 404 || hasLoggedRef.current) {
			return;
		}

		hasLoggedRef.current = true;

		const loggableError = getLoggableError(err, error, statusCode);

		sendException({
			exception: loggableError,
			hint: {
				tags: {
					exceptionLabel: ERROR_LOG_TAGS.ERROR_PAGE_VIEWED,
					statusCode: String(statusCode),
				},
			},
			title: `[CLIENT ERROR] [${statusCode}] - ${loggableError.message}`,
			severity: LOG_LEVELS.ERROR as any,
			methodName: 'ErrorPage',
			metaData: {
				statusCode,
				errorName: loggableError.name,
				errorMessage: loggableError.message,
			},
		});
	}, [dispatch, err, error, statusCode]);

	// Load cities client-side for 404 pages (previously done in getInitialProps via store).
	useEffect(() => {
		if (statusCode !== 404 || !loadCitiesByParams) {
			return;
		}
		loadCitiesByParams({
			sortType: CITY_SORT_TYPE.TOP,
			language: language ?? DEFAULT_LANGUAGE,
			limit: TOP_DESTINATIONS_COUNT,
			discoverable: true,
		});
	}, [statusCode, loadCitiesByParams, language]);

	const isDesktop =
		deviceType != null
			? deviceType === DEVICE_TYPE.DESKTOP
			: PlatformUtils.isDesktop();

	const desktopError =
		statusCode === 404 ? (
			<DesktopNotFound {...props} />
		) : (
			<DesktopError {...props} />
		);
	const mobileError =
		statusCode === 404 ? (
			<MobileNotFound {...props} />
		) : (
			<MobileError {...props} />
		);
	return isDesktop ? desktopError : mobileError;
};

/**
 * `_error.tsx` cannot use getServerSideProps (Next.js restriction).
 * getInitialProps does not receive `messages` from `getAppCommonPageProps`, so we
 * load the bundled locale here so `_app` → `NextIntlClientProvider` can render
 * translated copy (same pattern as `initServerContext` lang resolution).
 */
ErrorPage.getInitialProps = async ({
	query,
	pathname,
	asPath,
	res,
	req,
	err,
}: any) => {
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const statusCode = res?.statusCode || err?.statusCode || 500;

	const cookies = req ? cookie.get({ req }) : cookie.get();
	const cookieLang = cookies?.[COOKIE.CONTENT_LANG];
	const paramLang =
		typeof query.lang === 'string'
			? query.lang.toLowerCase()
			: Array.isArray(query.lang)
			? query.lang[0]?.toLowerCase()
			: undefined;
	const lang = getFirstValidLocale([
		paramLang || '',
		cookieLang || '',
		DEFAULT_LANGUAGE,
	]);

	let messages: Record<string, unknown> = {};
	try {
		messages = (await loadMessages({ lang })) as Record<string, unknown>;
	} catch {
		// Intentionally empty: _app will still mount; intl falls back to keys.
	}

	// Detect device type from CloudFront/UA headers so the component renders
	// the correct layout on first server render without relying on PlatformUtils.ua.
	const deviceType = req
		? PlatformUtils.cdnDetectDevice(req)
		: DEVICE_TYPE.DESKTOP;

	// Log server-side errors in production (non-404)
	if (req && res && isProductionEnvironment() && statusCode !== 404) {
		const loggableError = err?.stack
			? err
			: new Error(`Server error (status: ${statusCode}) - ${asPath}`);

		sendException({
			exception: loggableError,
			hint: {
				tags: {
					exceptionLabel: ERROR_LOG_TAGS.ERROR_PAGE_VIEWED,
					statusCode: String(statusCode),
				},
			},
			title: `[PAGE LOADING ERROR] [${statusCode}] - ${asPath}`,
			severity: LOG_LEVELS.ERROR as any,
			methodName: 'ErrorPage.getInitialProps',
			category: LOG_CATEGORIES.PAGE_LOADING_ERROR,
			metaData: {
				statusCode,
				path: asPath,
				errorName: loggableError.name,
				errorMessage: loggableError.message,
			},
		});
	}

	return { location, err, statusCode, deviceType, messages, lang };
};

export default ErrorPage;
