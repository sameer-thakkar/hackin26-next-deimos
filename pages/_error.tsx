import React from 'react';
import { useDispatch } from 'react-redux';
import { captureException } from '@sentry/nextjs';

import { sendLog } from 'Server/logger';

import CommonError from 'Containers/common/error';
import CommonNotFound from 'Containers/common/notFound';

import { isProductionEnvironment } from 'Utils/envUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';

import {
	LOG_CATEGORIES,
	PAGE_TYPE,
	SENTRY_TAGS,
	UNKNOWN_ERROR,
} from 'Constants/constants';

const ErrorPage = (props: any) => {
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

	return statusCode === 404 ? (
		<CommonNotFound {...props} />
	) : (
		<CommonError {...props} />
	);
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
