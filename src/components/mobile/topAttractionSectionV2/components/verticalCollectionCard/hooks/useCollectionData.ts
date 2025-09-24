import { useSelector } from 'react-redux';

import { getCollectionUrlAsPath } from 'Utils/collectionsUtils';
import { getProductFeedSortKey } from 'Utils/productUtils';
import { getCurrenciesMap, getProductsByCollectionId } from 'Utils/stateUtils';

import {
	SORT_MODE_KEY,
	TOFU_CITY_BOOKINGS_LAST_MONTH,
} from 'Constants/constants';

export const useCollectionData = (
	collectionId: string,
	cityCode: string,
	urlSlugs: Record<string, string>,
	lang: string,
) => {
	const paramKey = getProductFeedSortKey({
		sortType: SORT_MODE_KEY.POPULARITY,
		ids: [],
	});

	const products = useSelector(
		state => getProductsByCollectionId(state, collectionId, paramKey) || {},
	);
	const currenciesMap = useSelector(getCurrenciesMap);

	const [lastMonthBookingCount] =
		TOFU_CITY_BOOKINGS_LAST_MONTH.get(cityCode)?.filter(
			bookingInfo => bookingInfo.collectionId === +collectionId,
		) ?? [];

	const collectionUrlAsPath = getCollectionUrlAsPath({ urlSlugs, lang });

	return {
		products,
		lastMonthBookingCount,
		currenciesMap,
		collectionUrlAsPath,
	};
};
