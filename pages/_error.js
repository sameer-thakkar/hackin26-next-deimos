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
import { trackEvent } from 'Utils/analytics';

/*Redux Thunks/Actions */
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';

/* Constants */
import {
	LOG_CATEGORIES,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SENTRY_TAGS,
	UNKNOWN_ERROR,
} from 'Constants/constants';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { sendLog } from 'Server/logger';

const ErrorPage = props => {
	const { statusCode, err } = props;
	const [searchBarDropdownStatus, setSearchStatus] = React.useState(null);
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

	const handleSearchBarDropdown = ({ searchLocation, initialState }) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
			[ANALYTICS_PROPERTIES.INITIAL_STATE]: initialState,
			[ANALYTICS_PROPERTIES.PLACEMENT]: SEARCH_LOCATION.MID,
		});
		setSearchStatus(searchLocation);
	};

	const desktopError =
		statusCode === 404 ? (
			<DesktopNotFound
				searchBarDropdownStatus={searchBarDropdownStatus}
				handleSearchBarDropdown={handleSearchBarDropdown}
				{...props}
			/>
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
