import { createContext, ReactElement, useContext } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getCurrency } from 'Utils/breakupUtils';
import {
	getBooking,
	getBreakup,
	getBreakupFetchingStatus,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';

const mappedProps = ({
	state,
	id,
	lang,
}: {
	state: Record<string, any>;
	id: string;
	lang?: string;
}) => {
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const selectedDate = getSelectedDate(state, id);
	const selectedTime = getSelectedTime(state, id);
	const breakup = getBreakup(state, id);
	const fetchingStatus = getBreakupFetchingStatus(state, id);
	const host = getHost(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const experienceTimeZone = getCurrentCityTimeZone(state);
	const domain = getDomainConfig(state);
	const currency = getCurrency(breakup);
	const isOpenDated = isTourGroupOpenDated(product);
	const userCountryCode = getUserGeoLocation(state)?.userCountryCode;

	return {
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		showCashbackInfo: domain.showCashbackInfo,
		checkoutMetadata,
		experienceTimeZone,
		currency,
		lang,
		isOpenDated,
		id,
		domain,
		userCountryCode,
	};
};

const BookingState = createContext<ReturnType<typeof mappedProps> | null>(null);

export const BookingStateContext = ({
	children,
}: {
	children: ReactElement;
}) => {
	const {
		query: { id, lang = 'en' },
	} = useRouter() as unknown as { query: { id: string; lang?: string } };

	const state = useSelector(state => state);

	const extractedState = mappedProps({ state, id, lang });

	return (
		<BookingState.Provider value={extractedState}>
			{children}
		</BookingState.Provider>
	);
};

export const useBookingContext = () => {
	return useContext<any>(BookingState);
};
