import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { receiveSessionKey, reserveSeats } from 'Actions/reserve';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchReserveSessionKey =
	({
		// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
		id,
		// @ts-expect-error TS(7031): Binding element 'selectedDate' implicitly has an '... Remove this comment to see the full error message
		selectedDate,
		// @ts-expect-error TS(7031): Binding element 'selectedTime' implicitly has an '... Remove this comment to see the full error message
		selectedTime,
		// @ts-expect-error TS(7031): Binding element 'selectedPax' implicitly has an 'a... Remove this comment to see the full error message
		selectedPax,
		// @ts-expect-error TS(7031): Binding element 'selectedVariantId' implicitly has... Remove this comment to see the full error message
		selectedVariantId,
		// @ts-expect-error TS(7031): Binding element 'selectedTourId' implicitly has an... Remove this comment to see the full error message
		selectedTourId,
	}) =>
	(dispatch: any, getState: any) => {
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/reserve/`;
		dispatch(
			reserveSeats({
				id,
				selectedDate,
				selectedTime,
				selectedPax,
				selectedVariantId,
			}),
		);
		return fetch(url, {
			method: 'POST',
			body: JSON.stringify({
				variantId: selectedVariantId,
				tourId: selectedTourId,
				paxNumber: selectedPax,
				date: selectedDate,
				time: selectedTime,
			}),
			headers: {
				'Content-Type': 'application/json',
			},
		})
			.then(response => response.json())
			.then(reservationDetails => {
				dispatch(
					receiveSessionKey({
						id,
						selectedVariantId,
						payload: {
							...reservationDetails,
							date: selectedDate,
							time: selectedTime,
							paxNumber: selectedPax,
						},
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				return null;
			});
	};
