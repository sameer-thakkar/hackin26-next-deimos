import { ACTIVE_LANGUAGE_CODES } from 'Constants/constants';

type TLocalizedHomeRouteArgs = {
	pathname: string;
	query: Record<string, any>;
};

const getFirstQueryValue = (value: unknown) => {
	if (Array.isArray(value)) {
		return value[0];
	}

	return typeof value === 'string' ? value : undefined;
};

export const isInvalidLocalizedHomeRoute = ({
	pathname,
	query,
}: TLocalizedHomeRouteArgs) => {
	const pathSegments = pathname.split('/').filter(Boolean);
	const langParam = getFirstQueryValue(query.lang)?.toLowerCase();

	if (!langParam || pathSegments.length !== 1) {
		return false;
	}

	const pathSegment = pathSegments[0]?.toLowerCase();
	const isLocalizedHomeRoute = pathSegment === langParam;

	return isLocalizedHomeRoute && !ACTIVE_LANGUAGE_CODES.includes(langParam);
};
