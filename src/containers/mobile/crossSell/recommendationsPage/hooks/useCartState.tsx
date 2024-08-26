import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { useCookies } from 'Hooks/useCookies';
import { getMinMaxSelectedDate } from 'Utils/crossSell/baseUtils';
import {
	getCalendarInventoriesStoreData,
	getCurrenciesMap,
	getCurrentCityTimeZone,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getPricingStore,
	getProductStore,
	getSandboxID,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

export const useCartState = () => {
	const router = useRouter();
	const currencyCookies = useCookies().currenyCode;
	const { currencyCode: currencyCodeFromPath } = getQueryObjectFromUrl(
		router.asPath,
	);
	return useSelector((state: any) => {
		const { minSelectedDate, maxSelectedDate } = getMinMaxSelectedDate(
			state.bookings,
		);
		return {
			state,
			hsid: getSandboxID(state),
			bookingTgids: Object.keys(state.bookings),
			lang: getCurrentLanguageCode(state),
			currencyCode:
				getCurrentCurrency(state) ||
				currencyCookies ||
				currencyCodeFromPath,
			fromDate: minSelectedDate,
			toDate: maxSelectedDate,
			inventoryTimeZone: getCurrentCityTimeZone(state),
			currenciesMap: getCurrenciesMap(state),
			userGeoLocation: getUserGeoLocation(state),
			pricingStore: getPricingStore(state),
			calendarInvsStore: getCalendarInventoriesStoreData(state),
			productStore: getProductStore(state),
		};
	});
};
