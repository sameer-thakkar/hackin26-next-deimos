import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { shallow } from 'zustand/shallow';
import { generateProductListKey } from 'Zustand/slices/productList/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TUseMastheadDataOptions } from 'Containers/common/collectionsPage/components/mastheadSection/types';
import {
	getCollectionRanking,
	getDescriptionText,
	getHeadingText,
	getRankingText,
	hasTopRanking,
} from 'Containers/common/collectionsPage/components/mastheadSection/utils';

import { useFetchQuery } from 'Hooks/useFetchQuery';
import { getCityUrl } from 'Utils/cityUtils';
import {
	getCity,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getDeviceType,
	getGuestCount,
} from 'Utils/stateUtils';

import {
	CURATED_HEADER_COLLECTION_IDS,
	DEVICE_TYPE,
	FALLBACK_GUEST_COUNT,
	SORT_MODE_KEY,
} from 'Constants/constants';

export const useMastheadData = ({
	collectionId,
	secondaryCityCode,
}: TUseMastheadDataOptions) => {
	const language = useSelector(getCurrentLanguageCode);
	const currentCityCode = useSelector(getCurrentCityCode);
	const currency = useSelector(getCurrentCurrency);

	const loadCollection = useZStore(state => state.loadCollection);
	const loadCollectionRankingsByCity = useZStore(
		state => state.loadCollectionRankingsByCity,
	);

	const collection = useZStore(
		state => state.collections[collectionId],
		shallow,
	);

	const { deviceType, cityInfo, guestCount } = useSelector(state => ({
		deviceType: getDeviceType(state),
		cityInfo: getCity(
			state,
			secondaryCityCode || collection?.primaryCity?.code,
		),
		guestCount: getGuestCount(state),
	}));

	const cityCode = secondaryCityCode || collection?.primaryCity?.code;

	const cityRankings = useZStore(
		state =>
			cityCode ? state.collectionRankingsByCity[cityCode] : undefined,
		shallow,
	);

	const collectionDataLoaded = useZStore(
		state => state.collectionDataLoaded[collectionId] ?? false,
	);
	const rankingsDataLoaded = useZStore(state =>
		cityCode ? state.collectionRankingsDataLoaded[cityCode] ?? false : true,
	);

	const collectionExists = Boolean(collection);
	const rankingsExist = Boolean(cityRankings && cityRankings.length > 0);

	const shouldFetchCollection = !collectionExists && !collectionDataLoaded;
	const shouldFetchRankings = Boolean(
		cityCode && !rankingsExist && !rankingsDataLoaded,
	);

	const shouldFetchAnyData = shouldFetchCollection || shouldFetchRankings;

	const { loading: dataLoading, error } = useFetchQuery(
		[collectionId, cityCode, language, currentCityCode, currency],
		async () => {
			const fetchPromises: Promise<any>[] = [];

			if (shouldFetchCollection) {
				fetchPromises.push(
					loadCollection({
						collectionId,
						cityCode: currentCityCode,
						language,
						currency,
					}),
				);
			}

			if (shouldFetchRankings && cityCode) {
				fetchPromises.push(loadCollectionRankingsByCity(cityCode));
			}

			await Promise.all(fetchPromises);
		},
		{ enabled: shouldFetchAnyData },
	);

	const collectionRanking = useMemo(
		() => getCollectionRanking(cityRankings, collectionId),
		[cityRankings, collectionId],
	);

	const isMobile = deviceType === DEVICE_TYPE.MOBILE;
	const cityDisplayName = cityInfo?.displayName;
	const isCurated = CURATED_HEADER_COLLECTION_IDS.includes(
		Number(collectionId),
	);
	const cityHref = getCityUrl({ city: cityInfo, paramLang: language });

	const totalServed =
		guestCount === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestCount / 1e6);

	const productListKey = useMemo(
		() =>
			generateProductListKey({
				identifier: collectionId,
				sortType: SORT_MODE_KEY.POPULARITY,
			}),
		[collectionId],
	);

	const poiCount = useZStore(
		state => state.productList[productListKey]?.length || 0,
	);

	const headingText = useMemo(
		() => getHeadingText(collection, isCurated),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- language triggers re-evaluation of translated strings
		[collection, isCurated, language],
	);

	const descriptionText = useMemo(
		() => getDescriptionText(collection, isCurated, poiCount),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- language triggers re-evaluation of translated strings
		[collection, isCurated, poiCount, language],
	);

	const ratingsInfo = collection?.ratings
		? {
				ratingsCount: collection.ratings.count,
				averageRating: collection.ratings.value,
		  }
		: undefined;

	const imageUrl = collection?.medias?.find(m => m.type === 'IMAGE')?.url;
	const videoUrl = collection?.medias?.find(m => m.type === 'VIDEO')?.url;

	const hasRanking = hasTopRanking(collectionRanking);

	const rankingText = useMemo(
		() => getRankingText(cityDisplayName, hasRanking, collectionRanking),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- language triggers re-evaluation of translated strings
		[hasRanking, collectionRanking, cityDisplayName, language],
	);

	return {
		collection,
		headingText,
		descriptionText,
		imageUrl,
		videoUrl,
		ratingsInfo,
		collectionRanking,
		cityDisplayName,
		cityHref,
		isMobile,
		isCurated,
		totalServed,
		hasRanking,
		rankingText,
		poiCount,
		language,
		loading: dataLoading,
		error,
	};
};
