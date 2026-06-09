import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import type { TIntlAdapter } from 'I18n/types';

import type { TCollection, TCollectionCardV2 } from 'ReduxTypes/collection';
import type { TCurrency } from 'ReduxTypes/generics';

import { GLOBAL_CITY_CODE } from 'Constants/constants';

export const getCollectionCardDetails = ({
	collectionDetails,
	intl,
	lang,
	currentCityCode,
	appendCityCode,
	currenciesMap,
	isSearch,
}: {
	collectionDetails: TCollection;
	intl: TIntlAdapter;
	lang: string;
	currentCityCode: string;
	appendCityCode: boolean;
	currenciesMap: Record<string, TCurrency>;
	isSearch: boolean;
}) => {
	const {
		heroImageUrl,
		heroMedia,
		cardMedia,
		cardImageUrl,
		startingPrice,
		urlSlugs,
		urlSlug,
		cityCode: collectionPrimaryCityCode,
		cityDisplayName,
	} = collectionDetails;

	const imageURL =
		cardImageUrl || cardMedia?.url || heroImageUrl || heroMedia?.url;

	const isGlobalCity =
		currentCityCode === null || currentCityCode === GLOBAL_CITY_CODE;
	const cityCodeParam =
		appendCityCode &&
		!isGlobalCity &&
		currentCityCode !== collectionPrimaryCityCode
			? currentCityCode
			: '';

	const collectionUrlAsPath = urlSlugs
		? getCollectionUrlAsPath({
				urlSlugs,
				lang,
				city: cityCodeParam,
		  })
		: urlSlug ?? '';

	let collectionStartingPrice;

	if (startingPrice) {
		const { listingPrice, currency } = startingPrice;
		const currencyObj = currenciesMap?.[currency];
		collectionStartingPrice = getLocalisedPrice(
			listingPrice,
			currencyObj,
			lang,
		);
	}

	const shouldShowCitySpecificPrice =
		appendCityCode &&
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice;

	let subHeading = shouldShowCitySpecificPrice
		? `${intl.t('FROM')} ${collectionStartingPrice}`
		: cityDisplayName;

	if (isSearch)
		subHeading = collectionStartingPrice
			? `${intl.t('FROM')} ${collectionStartingPrice}`
			: cityDisplayName;

	return {
		collectionUrlAsPath,
		collectionStartingPrice,
		subHeading,
		imageURL,
		collectionDetails,
		cityCode: collectionPrimaryCityCode,
	};
};

export const getCollectionCardDetailsV2 = ({
	collectionDetails,
	intl,
	lang,
	currentCityCode,
	appendCityCode,
	currenciesMap,
	isSearch,
}: {
	collectionDetails: TCollectionCardV2;
	intl: TIntlAdapter;
	lang: string;
	currentCityCode: string;
	appendCityCode: boolean;
	currenciesMap: Record<string, TCurrency>;
	isSearch: boolean;
}) => {
	const { medias, listingPrice, urlSlug, primaryCity } = collectionDetails;

	let collectionStartingPrice;

	if (listingPrice) {
		const currencyObj = currenciesMap?.[listingPrice.currency];
		collectionStartingPrice = getLocalisedPrice(
			listingPrice.listingPrice,
			currencyObj,
			lang,
		);
	}

	const shouldShowCitySpecificPrice =
		appendCityCode &&
		currentCityCode &&
		currentCityCode !== GLOBAL_CITY_CODE &&
		collectionStartingPrice;

	let subHeading = shouldShowCitySpecificPrice
		? `${intl.t('FROM')} ${collectionStartingPrice}`
		: primaryCity.displayName;

	if (isSearch) {
		subHeading = collectionStartingPrice
			? `${intl.t('FROM')} ${collectionStartingPrice}`
			: primaryCity.displayName;
	}

	return {
		collectionUrlAsPath: urlSlug,
		collectionStartingPrice,
		subHeading,
		imageURL: medias?.[0]?.url,
		collectionDetails,
		cityCode: primaryCity.code,
	};
};
