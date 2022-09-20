import fetch from 'Utils/fetchWrapper';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { error } from 'Utils/logUtils';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { receiveSessionKey, reserveSeats } from 'Actions/reserve';

export const fetchReserveSessionKey =
	({
		id,
		selectedDate,
		selectedTime,
		selectedPax,
		selectedVariantId,
		selectedTourId,
	}) =>
	(dispatch, getState) => {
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
