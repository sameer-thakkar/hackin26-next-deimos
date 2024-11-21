import { isDevelopmentEnvironment } from 'Utils/envUtils';

import { LTD_COLLECTION_ID } from 'Constants/constants';

import { getBaseUrl } from './url';

export const getWhitelistedCategoryIds = ({ host }: any) => {
	let subdomain = isDevelopmentEnvironment()
		? new URL(getBaseUrl() ?? '').host.split('.')[0] // for local development
		: host.split('.')[0];
	switch (subdomain) {
		case 'margotickets':
		case 'evanevans':
			return [String(LTD_COLLECTION_ID)];
		default:
			return null;
	}
};

export const getWhitelistedCategoryUrl = ({ host }: any) => {
	const whitelistedCategoryIds = getWhitelistedCategoryIds({ host });
	if (whitelistedCategoryIds) {
		return `/category/${whitelistedCategoryIds[0]}`;
	}
	return null;
};

export const showCategories = ({ host }: { host: string }) =>
	!getWhitelistedCategoryIds({ host });
