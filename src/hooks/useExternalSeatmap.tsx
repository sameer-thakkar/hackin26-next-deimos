import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { trackEvent, trackPageView } from 'Utils/analytics';
import { findTourId, findVariantId } from 'Utils/bookingUtils';
import { fetchExternalSeatmap } from 'Utils/entradasIframe';
import { getBooking, getPricing } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

export const useExternalSeatmap = () => {
	const [showCalendar, setShowCalendar] = useState(false);
	const [externalSeatmapHtml, setExternalSeatmapHtml] = useState(null);
	const [iframeLoadingStartTime, setIframeLoadingStartTime] = useState(0);
	const [iframeLoaded, setIframeLoaded] = useState(false);
	const seatmapContainerRef = useRef(null);

	const router = useRouter();
	const dispatch = useDispatch();
	const { id } = router.query;

	const { selectedDate, selectedTime, selectedTourId } = useSelector(state =>
		getBooking(state, id),
	);
	const pricing = useSelector(state => getPricing(state, id));

	const updateTourDetails = useCallback(() => {
		const tourId = findTourId(pricing, selectedDate, selectedTime);
		const variantId = findVariantId(pricing, tourId);
		dispatch(setBookingTourId({ id, tourId }, false));
		dispatch(setBookingVariantId({ id, variantId }, false));
	}, [dispatch, id, pricing, selectedDate, selectedTime]);

	const hideCalendar = () => setShowCalendar(false);
	const editCalendar = () => {
		trackEvent({
			eventName: 'Seatmap Page Edit Datetime Clicked',
		});
		setShowCalendar(true);
	};

	useEffect(() => {
		if (!selectedDate || !selectedTime) {
			setShowCalendar(true);
		}

		if (selectedDate && selectedTime && id && pricing) {
			updateTourDetails();
			if (selectedTourId) {
				setIframeLoaded(false);
				setIframeLoadingStartTime(performance.now());
				fetchExternalSeatmap({
					tourId: selectedTourId,
					selectedDate,
					selectedTime,
				}).then(htmlString => {
					if (htmlString) setExternalSeatmapHtml(htmlString);
				});
			}
		}

		if (seatmapContainerRef.current) {
			const element = seatmapContainerRef.current as any;
			const rect = element.getBoundingClientRect();
			const distanceFromTop = rect.top;
			const newHeight = `calc(100vh - ${distanceFromTop}px)`;
			element.style.height = newHeight;
		}
	}, [
		selectedDate,
		selectedTime,
		id,
		pricing,
		selectedTourId,
		updateTourDetails,
		dispatch,
	]);

	useEffect(() => {
		trackEvent({
			eventName: 'Seats Page Viewed',
			[ANALYTICS_PROPERTIES.FLOW_TYPE]: 'hifi-seatmap',
			[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: id,
		});
	}, [id]);

	useEffect(() => {
		if (
			doesCurrentRouteIncludeString(
				BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT,
				router,
			)
		)
			trackPageView({
				pageType: 'Seats Page',
			});
	}, []);

	return {
		showCalendar,
		hideCalendar,
		id,
		editCalendar,
		seatmapContainerRef,
		externalSeatmapHtml,
		iframeLoadingStartTime,
		iframeLoaded,
		setIframeLoaded,
	};
};
