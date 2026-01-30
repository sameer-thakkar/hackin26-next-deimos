import React, { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';

import DesktopError from 'Containers/desktop/error';
import DesktopNotFound from 'Containers/desktop/notFound';
import MobileError from 'Containers/mobile/error';
import MobileNotFound from 'Containers/mobile/notFound';

import { sendException } from 'Utils/coralogix/log';
import { isProductionEnvironment } from 'Utils/envUtils';
import { getLoggableError } from 'Utils/logUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';

import {
	ERROR_LOG_TAGS,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
} from 'Constants/constants';

const ErrorPage = (props: any) => {
	const { statusCode, err, error } = props;
	const dispatch = useDispatch();
	const hasLoggedRef = useRef(false);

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
	return PlatformUtils.isDesktop() ? desktopError : mobileError;
};

ErrorPage.getInitialProps = async ({
	store,
	query,
	pathname,
	asPath,
	res,
	req,
	err,
}: any) => {
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const statusCode = res?.statusCode || err?.statusCode || 500;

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

	await store.dispatch(changePage(PAGE_TYPE.ERROR));
	await store.dispatch(fetchCities());

	return { location, err, statusCode };
};

export default ErrorPage;
