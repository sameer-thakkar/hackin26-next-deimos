import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getFingerprintVisitorId } from 'Utils/analytics';

import { setFingerprintVisitorDetails } from 'Actions/booking';

export const useFetchAndSetFingerprint = () => {
	const dispatch = useDispatch();
	const { booking } = useBookingState();
	useEffect(() => {
		const { fingerprintVisitorDetails } = booking;
		const fetchAndSetFingerprintDetails = async () => {
			const details = await getFingerprintVisitorId();
			dispatch(
				setFingerprintVisitorDetails({ id: booking?.id, details }),
			);
		};
		if (!fingerprintVisitorDetails) {
			fetchAndSetFingerprintDetails();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
};
