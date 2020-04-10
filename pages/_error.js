/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import MobileNotFound from 'Containers/mobile/notFound';
import MobileError from 'Containers/mobile/error';
import DesktopNotFound from 'Containers/desktop/notFound';
import DesktopError from 'Containers/desktop/error';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

/*Redux Thunks/Actions */
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';

/* Constants */
import { PAGE_TYPES } from 'Constants/constants';
import { getLocationObjectFromRouter } from '../deimos/src/utils/urlUtils';

const Error = props => {
	const { statusCode } = props;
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

Error.getInitialProps = async ({ store, query, pathname, asPath }) => {
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	await store.dispatch(changePage(PAGE_TYPES.ERROR));
	await store.dispatch(fetchCities());
	return { location };
};

export default Error;
