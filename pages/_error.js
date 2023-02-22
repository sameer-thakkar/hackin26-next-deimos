/* Node Dependencies */
import React from 'react';
import { useDispatch } from 'react-redux';
import { captureException } from '@sentry/nextjs';

/* Components/Containers */
import MobileNotFound from 'Containers/mobile/notFound';
import MobileError from 'Containers/mobile/error';
import DesktopNotFound from 'Containers/desktop/notFound';
import DesktopError from 'Containers/desktop/error';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { isProductionEnvironment } from 'Utils/envUtils';

/*Redux Thunks/Actions */
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';

/* Constants */
import {
	LOG_CATEGORIES,
	PAGE_TYPE,
	SENTRY_TAGS,
	UNKNOWN_ERROR,
} from 'Constants/constants';
import { sendLog } from 'Server/logger';

const ErrorPage = props => {
	const { statusCode, err } = props;
	const dispatch = useDispatch();

	React.useEffect(() => {
		dispatch(changePage(PAGE_TYPE.ERROR));
		if (statusCode !== 404)
			captureException(err?.stack ? err : new Error(UNKNOWN_ERROR), {
				tags: {
					exceptionLabel: SENTRY_TAGS.ERROR_PAGE_VIEWED,
				},
			});
	}, [err, statusCode]);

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
}) => {
	if (req && res && isProductionEnvironment()) {
		if (res.statusCode !== 404) {
			captureException(err?.stack ? err : new Error(UNKNOWN_ERROR), {
				tags: {
					exceptionLabel: SENTRY_TAGS.ERROR_PAGE_VIEWED,
				},
			});
		} else {
			// err is null for 404 case.
			sendLog({
				err: new Error(
					`[PAGE LOADING ERROR] [${res.statusCode}] - ${asPath} ${
						Object.keys(query).length !== 0
							? JSON.stringify(query)
							: ''
					}`,
				),
				category: LOG_CATEGORIES.PAGE_LOADING_ERROR,
				level: 'WARNING',
			});
		}
	}
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	await store.dispatch(changePage(PAGE_TYPE.ERROR));
	await store.dispatch(fetchCities());
	return { location, err };
};

export default ErrorPage;
