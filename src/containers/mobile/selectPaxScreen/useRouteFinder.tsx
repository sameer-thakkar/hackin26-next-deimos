import { useRouter } from 'next/router';

import { checkIsMicroband, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { getSanitizedPaxQuery } from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE, MWEB_DRAWER_TYPES } from 'Constants/constants';

const useRouteFinder = ({
	lang,
	booking,
	product,
	couponCode,
	isRouteToRecommendationsPage,
	id,
	currencyCode,
	isOpenDated,
	mbName,
	addOnEnabled,
}: any) => {
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		selectionMap,
		groupSize,
		instantCheckout,
	} = booking;

	const router = useRouter();

	const getNextRoute = (nextStage: string) =>
		getBookingFlowRoute({
			lang,
			stage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
			couponCode,
			...(isRouteToRecommendationsPage || addOnEnabled
				? { isAddOnFlow: true }
				: {}),
		});

	const getNextUrl = (nextStage: string) =>
		getBookingFlowUrl({
			id,
			lang,
			stage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
			couponCode,
			currencyCode,
			...(isRouteToRecommendationsPage && addOnEnabled
				? { isAddOnFlow: true }
				: {}),
		});

	const nextRoute = getNextRoute(
		isRouteToRecommendationsPage
			? BOOKING_FLOW_STAGE.RECOMMENDATIONS
			: BOOKING_FLOW_STAGE.CHECKOUT,
	);

	const nextUrl = getNextUrl(
		isRouteToRecommendationsPage
			? BOOKING_FLOW_STAGE.RECOMMENDATIONS
			: BOOKING_FLOW_STAGE.CHECKOUT,
	);

	const onPaxSelectionClose = () => {
		if (instantCheckout) {
			router.back();
		}
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(product),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});

		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({ id, lang, stage, date: selectedDate, couponCode });
	};

	return { nextRoute, nextUrl, onPaxSelectionClose };
};

export default useRouteFinder;
