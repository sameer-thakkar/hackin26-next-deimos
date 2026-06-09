import { useRouter } from 'next/router';
import { getCurrentCityTimeZone } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getCurrency } from 'Utils/breakupUtils';
import {
	getBooking,
	getBreakup,
	getBreakupFetchingStatus,
	getCheckoutMetadataById,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';

import type { TRootState } from 'ReduxTypes/rootState';

const mappedProps = ({
	state,
	id,
	lang,
	experienceTimeZone,
}: {
	state: Record<string, any>;
	id: string;
	lang?: string;
	experienceTimeZone?: string;
}) => {
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const selectedDate = getSelectedDate(state, id);
	const selectedTime = getSelectedTime(state, id);
	const selectedVariantId = getSelectedVariantId(state, id);
	const selectedTourId = getSelectedTourId(state, id);
	const breakup = getBreakup(state);
	const fetchingStatus = getBreakupFetchingStatus(state);
	const host = getHost(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const domain = getDomainConfig(state);
	const currency = getCurrency(breakup);
	const isOpenDated = isTourGroupOpenDated(product);
	const userCountryCode = getUserGeoLocation(state)?.userCountryCode;
	const cardBin = state?.paymentCard?.cardBin;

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
		selectedVariantId,
		selectedTourId,
		cardBin,
	};
};

export const getTourGroupIdFromState = (state: TRootState) =>
	Object.keys(state.bookings)?.[0];

export const useBookingState = ({ id }: { id?: string } = {}) => {
	const {
		query: { id: idFromQuery, lang = 'en' },
	} = useRouter() as unknown as { query: { id: string; lang?: string } };

	const experienceTimeZone = useZStore(getCurrentCityTimeZone);
	return useAppSelector(state =>
		mappedProps({
			state,
			id: id ?? idFromQuery ?? getTourGroupIdFromState(state),
			lang,
			experienceTimeZone,
		}),
	);
};
