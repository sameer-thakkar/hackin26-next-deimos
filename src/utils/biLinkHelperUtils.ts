import { read, write } from 'Utils/localStorageUtils';
import { log } from 'Utils/logUtils';
import { computeTimestampFromWildcard } from 'Utils/timeUrgencyUtils';

import { BANNER_TYPES, TIMER_INFO_EXPERIMENT } from 'Constants/constants';

export const getValidBannerInfoFromLocalStore = (
	location,
	currentCity,
	bannerDataFromLocalStore,
) => {
	const bannerType = bannerDataFromLocalStore.type;
	switch (bannerType) {
		case BANNER_TYPES.COUPON: {
			const currentTourGroupId = location.query.id;
			const tourGroupIdFromStore = bannerDataFromLocalStore.validId;
			return currentTourGroupId === tourGroupIdFromStore &&
				!location.pathname.includes('category')
				? bannerDataFromLocalStore
				: null;
		}
		default: {
			const currentCityFromStore = bannerDataFromLocalStore.validCity;
			return currentCityFromStore === currentCity
				? bannerDataFromLocalStore
				: null;
		}
	}
};

export const checkBannerInfoInLocalStore = (bannerInfo, storeValue) =>
	storeValue.d === bannerInfo.d &&
	storeValue.c === bannerInfo.c &&
	storeValue.t === bannerInfo.t &&
	storeValue.type === bannerInfo.type &&
	storeValue.displayType === bannerInfo.displayType &&
	storeValue.onClose === bannerInfo.onClose &&
	storeValue.platform === bannerInfo.platform &&
	storeValue.tnc === bannerInfo.tnc &&
	storeValue.desc === bannerInfo.desc &&
	storeValue.size === bannerInfo.size &&
	storeValue.shortDesc === bannerInfo.shortDesc &&
	storeValue.actionPrimary === bannerInfo.actionPrimary &&
	storeValue.actionSecondary === bannerInfo.actionSecondary &&
	storeValue.formHint === bannerInfo.formHint &&
	storeValue.background === bannerInfo.background &&
	storeValue.actionPrimary === bannerInfo.actionPrimary &&
	storeValue.isBannerSticky === bannerInfo.isBannerSticky &&
	storeValue.enableGeoLocationDiscount ===
		bannerInfo.enableGeoLocationDiscount;

export const getBannerInfo = (location, city) => {
	const bannerInfoRaw = location.query.bi;
	const currentCity = city?.currentCityCode;
	let bannerInfo;
	if (bannerInfoRaw) {
		try {
			bannerInfo = decodeBiLink(bannerInfoRaw);
			bannerInfo.isValid = true;
			if (bannerInfo.wildCard) {
				bannerInfo.d =
					computeTimestampFromWildcard(bannerInfo.wildCard) ||
					bannerInfo.d;
			}
			const storeValue = read(TIMER_INFO_EXPERIMENT);
			if (
				storeValue &&
				checkBannerInfoInLocalStore(bannerInfo, storeValue)
			) {
				storeValue.openModal = true;
				storeValue.validCity = currentCity;
				storeValue.validId = location.query ? location.query.id : null;
				write(TIMER_INFO_EXPERIMENT, storeValue);
				return storeValue;
			}
			bannerInfo.openModal = true;
			bannerInfo.validCity = currentCity;
			bannerInfo.validId = location.query ? location.query.id : null;

			// Can add some checks before writing to local storage

			write(TIMER_INFO_EXPERIMENT, bannerInfo);
			return bannerInfo;
		} catch (e) {
			log(e);
		}
	}
	//Take info from local store with checks if present otherwise send a false bannerInfo
	const bannerInfoFromStore = read(TIMER_INFO_EXPERIMENT);
	const validBannerInfoFromLocalStore = bannerInfoFromStore
		? getValidBannerInfoFromLocalStore(
				location,
				currentCity,
				bannerInfoFromStore,
		  )
		: null;
	return validBannerInfoFromLocalStore || { isValid: false };
};

export const decodeBiLink = biLink =>
	JSON.parse(decodeURIComponent(atob(biLink)));

export const decodeUtf8BiLink = location => {
	const bannerInfoRaw = location.query.bi;
	if (bannerInfoRaw) {
		let decodedBilink = atob(bannerInfoRaw);
		try {
			decodedBilink = escape(decodedBilink);
		} catch (e) {
			log(e);
		}
		const biLinkData = JSON.parse(decodeURIComponent(decodedBilink));
		biLinkData.isValid = true;
		biLinkData.openModal = true;
		return biLinkData;
	}
	return {};
};

export const encodeBiLink = (biLinkObj, isEditor) =>
	isEditor
		? btoa(encodeURIComponent(JSON.stringify(biLinkObj, null, '\t')))
		: btoa(encodeURIComponent(JSON.stringify(biLinkObj)));

interface IBiLinkConfigDetail {
	keyProp: string;
	valueProp: string | boolean;
	description: string;
	enabled: boolean;
	type: 'input' | 'dropdown' | 'checkbox';
	options?: Array<string | boolean>;
	isRequired: boolean;
}

export const defaultBiLinkConfig: Array<IBiLinkConfigDetail> = [
	{
		keyProp: 't',
		valueProp: '',
		description: 'Heading of the banner (required)',
		enabled: true,
		type: 'input',
		isRequired: true,
	},
	{
		keyProp: 'desc',
		valueProp: '',
		description: 'Description/Sub Heading of the banner (required)',
		type: 'input',
		enabled: true,
		isRequired: true,
	},
	{
		keyProp: 'c',
		valueProp: '',
		description: 'Coupon Code',
		type: 'input',
		enabled: true,
		isRequired: false,
	},
	{
		keyProp: 'type',
		valueProp: 'PROMO_MANUAL',
		description:
			'Type of the banner Auto apply, Manual apply, Form and Information Banner.',
		enabled: true,
		type: 'dropdown',
		options: ['PROMO_MANUAL', 'PROMO_AUTO', 'FORM', 'INFORMATION'],
		isRequired: false,
	},
	{
		keyProp: 'subText',
		valueProp: '',
		description:
			'Short Description/Heading of the banner - To be used for sticky banner',
		type: 'input',
		enabled: false,
		isRequired: false,
	},
	{
		keyProp: 'successTitle',
		valueProp: '',
		description:
			'Success title of the banner after the coupon has been auto-applied',
		type: 'input',
		enabled: false,
		isRequired: false,
	},
	{
		keyProp: 'successText',
		valueProp: '',
		description:
			'Success description text after the coupon has been auto-applied',
		type: 'input',
		enabled: false,
		isRequired: false,
	},
	{
		keyProp: 'd',
		valueProp: '',
		description:
			'UNIX Timestamp (in miliseconds) when this coupon code will expire.',
		type: 'input',
		enabled: false,
		isRequired: false,
	},
	{
		keyProp: 'wildCard',
		valueProp: 'MONTHLY',
		description:
			'The expiry pattern for expiry of coupon like the end of the month/day/week. wildCard will take precedence over d.',
		enabled: false,
		type: 'dropdown',
		options: ['MONTHLY', 'WEEKLY', 'DAILY', 'FORTNIGHTLY'],
		isRequired: false,
	},
	{
		keyProp: 'background:url',
		valueProp: '',
		description: 'Background Image Url',
		enabled: false,
		type: 'input',
		isRequired: false,
	},
	{
		keyProp: 'actionPrimary:text',
		valueProp: '',
		description: 'The primary CTA Text',
		enabled: false,
		type: 'input',
		isRequired: false,
	},
	{
		keyProp: 'isDismissiable',
		valueProp: true,
		description:
			'Should user be allowed to close the banner. Default is true',
		enabled: false,
		type: 'dropdown',
		options: [true, false],
		isRequired: false,
	},
	{
		keyProp: 'tnc',
		valueProp: '',
		description: 'Terms and condition for the Popup ',
		enabled: false,
		type: 'input',
		isRequired: false,
	},
	{
		keyProp: 'size',
		valueProp: '',
		description:
			'Size of the desktop popup banner. Mention width*height in pixels. Eg. 300*500',
		enabled: false,
		type: 'input',
		isRequired: false,
	},
	{
		keyProp: 'displayType',
		valueProp: 'PARTIAL',
		description:
			'The size of the ProductBanner Popup. Full width or partial view.',
		enabled: false,
		type: 'dropdown',
		options: ['PARTIAL', 'FULL', 'TOP', 'BOTTOM'],
		isRequired: false,
	},
	{
		keyProp: 'onClose',
		valueProp: 'BOTTOM',
		description:
			'Decides whether we want to show the banner, and if yes then the position of it. Top or Bottom of the screen',
		enabled: false,
		type: 'dropdown',
		options: ['BOTTOM', 'TOP', 'NONE'],
		isRequired: false,
	},
	{
		keyProp: 'platform',
		valueProp: 'ALL',
		description:
			'The platform where we want to show the popup that is desktop web or mWeb or both.',
		enabled: false,
		type: 'dropdown',
		options: ['ALL', 'MOBILE', 'DESKTOP'],
		isRequired: false,
	},
	{
		keyProp: 'isBannerSticky',
		valueProp: false,
		description:
			'Decides whether you want the banner to be sticky or not. If false we show cross button on the sticky banner to close it.',
		enabled: false,
		type: 'checkbox',
		isRequired: false,
	},
	{
		keyProp: 'enableGeoLocationDiscount',
		valueProp: false,
		description: 'Enable Geolocation Discounts feature',
		enabled: false,
		type: 'checkbox',
		isRequired: false,
	},
];

export const modifyBiLinkState = (keyValue, value, biLinkObj, modifyEnable) => {
	let modifiedProperty = biLinkObj?.find(
		({ keyProp }) => keyValue === keyProp,
	);
	if (modifiedProperty)
		modifiedProperty[modifyEnable ? 'enabled' : 'valueProp'] = value;
	return biLinkObj;
};

class BiLinkPropMissingError extends Error {
	constructor(message: string) {
		super();
		this.message = message;
	}
}

export const getMinifiedBiLinkObject = biLinkObj => {
	let modifiedBiLink = {};
	biLinkObj.forEach(({ keyProp, valueProp, enabled, isRequired }) => {
		const keyPropArray = keyProp.split(':');
		if (enabled) {
			const result = keyPropArray
				.reverse()
				.reduce((res, key) => ({ [key]: res }), valueProp);

			if (isRequired && !result[keyProp]) {
				throw new BiLinkPropMissingError(`${keyProp} is missing`);
			}
			modifiedBiLink = {
				...modifiedBiLink,
				...result,
			};
		}
	});

	return modifiedBiLink;
};

const checkIfPropertyExists = (keyPropArray, minifiedBiLink) => {
	let valueIfExists;
	for (let i = 0; i < keyPropArray.length; i++) {
		// eslint-disable-next-line no-prototype-builtins
		if (minifiedBiLink && !minifiedBiLink.hasOwnProperty(keyPropArray[i])) {
			return { isKeyExists: false, valueIfExists: '' };
		}
		valueIfExists = minifiedBiLink[keyPropArray[i]];
		minifiedBiLink = minifiedBiLink[keyPropArray[i]];
	}
	return { isKeyExists: true, valueIfExists: valueIfExists };
};

export const getExpandedBiLinkObject = minifiedBiLink => {
	let expandedBiLinkObject = [...defaultBiLinkConfig];
	expandedBiLinkObject.forEach(configObject => {
		const { keyProp } = configObject;
		const keyPropArray = keyProp.split(':');
		let { isKeyExists, valueIfExists } = checkIfPropertyExists(
			keyPropArray,
			minifiedBiLink,
		);
		if (isKeyExists) {
			configObject.enabled = true;
			configObject.valueProp = valueIfExists;
		} else {
			configObject.enabled = false;
		}
	});
	return expandedBiLinkObject;
};
