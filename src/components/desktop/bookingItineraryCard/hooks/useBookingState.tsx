import type { RootStateOrAny } from 'react-redux';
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
	getSelectedTourId,
	getSelectedVariantId,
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
	const selectedVariantId = getSelectedVariantId(state, id);
	const selectedTourId = getSelectedTourId(state, id);
	const breakup = getBreakup(state);
	const fetchingStatus = getBreakupFetchingStatus(state);
	const host = getHost(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const experienceTimeZone = getCurrentCityTimeZone(state);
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

export const getTourGroupIdFromState = (state: RootStateOrAny) =>
	Object.keys(state.bookings)?.[0];

export const useBookingState = ({ id }: { id?: string } = {}) => {
	const {
		query: { id: idFromQuery, lang = 'en' },
	} = useRouter() as unknown as { query: { id: string; lang?: string } };

	return useSelector(state =>
		mappedProps({
			state,
			id: id ?? idFromQuery ?? getTourGroupIdFromState(state),
			lang,
		}),
	);
};
