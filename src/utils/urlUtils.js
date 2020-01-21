import { browserHistory } from 'react-router';
import queryParser from 'query-string';
import { Map } from 'immutable';
import { ProfileType } from 'Models/user';
import EnvUtils from './envUtils';
import StateUtils from './stateUtils';
import StringUtils from './stringUtils';
import { validateDate, validateTime } from './validationUtils';
import Gen from './gen';
import DateUtils from './dateUtils';
import {
	FILTER_KEYS,
	FLEXIBLE_START_TIME,
	PAX_QUERY_PREFIX,
	PRODUCT_BOOKING_STAGE,
} from 'Constants/constants';
import { hasValidPax } from './bookingFlowUtils';

class UrlUtils {
	static getWebPathString(str) {
		return StringUtils.replaceNotAlphaNumbericWithHyphen(str.toLowerCase());
	}

	static getApiString(str) {
		return (str || '').toUpperCase().replace('-', '_');
	}

	/**
	 * Returns internal host for server-side calls, else the public endpoint
	 * Uses environment variables API_HOST_INTERNAL and API_HOST,
	 *
	 * @returns string - The api server location
	 */
	static getApiBaseUrl() {
		// Fix Me
		// if (EnvUtils.isServer()) {
		// 	return process.env.API_BASE_URL_INTERNAL;
		// }
		// return process.env.API_BASE_URL;
		return 'https://api.headout.com';
	}

	static getApiCDNBaseUrl({ state = new Map() }) {
		// if (StateUtils.getUserProfileType(state) === ProfileType.AFFILIATE) {
		// 	return UrlUtils.getApiBaseUrl();
		// }
		// return process.env.API_CDN_BASE_URL;
		return 'https://api.headout.com';
	}

	/**
	 *
	 * @returns string - The base URL of the server
	 */
	static getBaseUrl() {
		return process.env.BASE_URL;
	}

	static getBaseHost() {
		return process.env.BASE_HOST;
	}

	static getCityFeedLink(cityCode) {
		const cityPath = this.getWebPathString(cityCode);
		return `${UrlUtils.getBaseUrl()}/cities/${cityPath}`;
	}

	static getCategoryLink(category) {
		const { id, urlSlug } = category;
		return `${UrlUtils.getBaseUrl()}/category/${id}/${urlSlug}`;
	}

	static getCategoryParams(category) {
		const { id, tags } = category;
		const tagsJoined = tags.join(',');
		return `tags=${tagsJoined}&categoryId=${id}`;
	}

	static getQueryObject(location) {
		return queryParser.parse(location.search);
	}

	static getQueryObjectFromUrl(url) {
		if (!url || !url.includes('?')) return {};
		const queryString = url.slice(url.indexOf('?') + 1);
		return queryParser.parse(queryString);
	}

	static getStringifiedQueryFromObject(queryJson, options) {
		return queryParser.stringify(queryJson, options);
	}

	static getPathnameFromUrl(url) {
		if (!url) return '';
		if (url.includes('?')) return url.slice(0, url.indexOf('?'));
		return url;
	}

	static getMergedQueryParams(location, queryParamsMap) {
		const queryObject = new Map(this.getQueryObject(location)).mergeDeep(
			queryParamsMap,
		);
		return this.getStringifiedQueryFromObject(queryObject.toJS());
	}

	static getBookingLandingStageUrl(url) {
		const bookingUrl = url.replace('/tour/', '/book/');
		const { SELECT } = PRODUCT_BOOKING_STAGE;
		const pathname = UrlUtils.getPathnameFromUrl(bookingUrl);
		const query = UrlUtils.getQueryObjectFromUrl(bookingUrl);
		const selectPageQuery = Object.assign({}, query, { stage: SELECT });
		return `${pathname}?${UrlUtils.getStringifiedQueryFromObject(
			selectPageQuery,
		)}`;
	}

	static getBookingStageUrl(location, stage) {
		const newLocation = Gen.clone(location);
		const url = newLocation.pathname.replace('/tour/', '/book/');
		const queryJson = this.getQueryObject(newLocation);
		queryJson.stage = stage;
		return `${url}?${this.getStringifiedQueryFromObject(queryJson)}`;
	}

	static getCurrencyFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.currencyCode && !Array.isArray(query.currencyCode)) {
			return query.currencyCode.toUpperCase();
		}
		return null;
	}

	static getLanguageFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.languageCode && !Array.isArray(query.languageCode)) {
			return query.languageCode.toLowerCase();
		}
		return null;
	}

	static getDateFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && validateDate(query.date) && !Array.isArray(query.date)) {
			return query.date;
		}
		return null;
	}

	static getTimeFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.time && !Array.isArray(query.time)) {
			if (query.time === FLEXIBLE_START_TIME) {
				return query.time;
			} else if (validateTime(query.time)) {
				return DateUtils.formatToInventoryTime(query.time);
			}
		}
		return null;
	}

	static getVariantFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.variantId && !Array.isArray(query.variantId)) {
			return query.variantId;
		}
		return null;
	}

	static getPaxFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query) {
			return Gen.fromEntries(
				Object.entries(query)
					.filter(
						([paramKey, paramValue]) =>
							paramKey
								.toLowerCase()
								.startsWith(PAX_QUERY_PREFIX) &&
							!isNaN(Number(paramValue)),
					)
					.map(([paramKey, paramValue]) => [
						paramKey.slice(PAX_QUERY_PREFIX.length),
						paramValue,
					]),
			);
		}
		return null;
	}

	static getSourceFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.source && !Array.isArray(query.source)) {
			return query.source;
		}
		return null;
	}

	static getSourcePiidFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.sourcePiid && !Array.isArray(query.sourcePiid)) {
			return query.sourcePiid;
		}
		return null;
	}

	static getCouponCodeFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.couponCode && !Array.isArray(query.couponCode)) {
			return query.couponCode;
		}
		return null;
	}

	static getConversionTrackingParameterFromUrl(location) {
		const query = this.getQueryObject(location);
		if (
			query &&
			query.trackConversion &&
			!Array.isArray(query.trackConversion)
		) {
			return query.trackConversion;
		}
		return null;
	}

	static getSelectorModalFromUrl(location) {
		const query = this.getQueryObject(location);
		if (query && query.selector && !Array.isArray(query.selector)) {
			return query.selector;
		}
		return null;
	}

	static getSanitizedPaxQuery(people) {
		if (hasValidPax(people)) {
			const { selectionMap, groupSize } = people;
			if (groupSize) {
				return {
					[`${PAX_QUERY_PREFIX}groupSize`]: groupSize,
				};
			}
			return Gen.fromEntries(
				Object.entries(selectionMap.toJS()).map(
					([paxType, paxSelection]) => [
						`${PAX_QUERY_PREFIX}${paxType.toLowerCase()}`,
						paxSelection,
					],
				),
			);
		}
		return {};
	}

	static setCurrentLocation(currentLocation) {
		UrlUtils.prevLocation = UrlUtils.currentLocation;
		UrlUtils.currentLocation = currentLocation;
	}

	static getFilters(location) {
		const queryObject = UrlUtils.getQueryObjectFromUrl(
			decodeURIComponent(location.search),
		);
		let filters = new Map({});
		FILTER_KEYS.forEach(key => {
			if (Object.prototype.hasOwnProperty.call(queryObject, key)) {
				filters = filters.set(key, queryObject[key]);
			}
		});
		return filters;
	}

	static removeFilterKeys(query) {
		const newQuery = Object.assign({}, query);
		FILTER_KEYS.forEach(key => {
			delete newQuery[key];
		});
		return newQuery;
	}

	static replacePageQuery(query) {
		const { pathname } = browserHistory.getCurrentLocation();
		const newLoc = browserHistory.createLocation({ pathname, query });
		browserHistory.replace(newLoc);
	}

	static changePageQuery(query) {
		const { query: currentQuery } = browserHistory.getCurrentLocation();
		UrlUtils.replacePageQuery({ ...currentQuery, ...query });
	}

	static removePageQuery(queryParam) {
		const { query: currentQuery } = browserHistory.getCurrentLocation();
		const newQuery = Gen.fromEntries(
			Object.entries(currentQuery).filter(
				([param]) => param !== queryParam,
			),
		);
		UrlUtils.replacePageQuery({ ...newQuery });
	}

	static doesLocationIncludeString = (stringToCheck, location) => {
		if (!location) {
			return false;
		}
		const { pathname } = location;
		return pathname.includes(stringToCheck);
	};

	static doesStringMatchQueryParameters = (stringToCheck, location) => {
		if (!location) {
			return false;
		}
		const { query } = location;
		return query && Object.keys(query).includes(stringToCheck);
	};

	static getHostName = url => {
		const match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
		if (
			match != null &&
			match.length > 2 &&
			typeof match[2] === 'string' &&
			match[2].length > 0
		) {
			return match[2];
		}
		return null;
	};

	static replaceTestingEnvURLwithProductionURL = url => {
		const hostName = UrlUtils.getHostName(url);
		if (hostName) {
			return url.replace(hostName, 'headout.com');
		}
		return url;
	};

	static isNumericProductId = id => !isNaN(id);

	static getErrorMessageFromUrl(location) {
		const queryObject = UrlUtils.getQueryObjectFromUrl(
			decodeURIComponent(location.search),
		);
		return queryObject && queryObject.errorMessage
			? queryObject.errorMessage
			: null;
	}
}

export default UrlUtils;
