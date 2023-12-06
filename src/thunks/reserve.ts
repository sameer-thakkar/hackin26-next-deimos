import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { receiveSessionKey, reserveSeats } from 'Actions/reserve';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { ERROR_MESSAGES } from 'Constants/constants';

export const fetchReserveSessionKey =
	({
		id,
		selectedDate,
		selectedTime,
		selectedPax,
		selectedVariantId,
		selectedTourId,
		signal,
	}: {
		id: string;
		selectedDate: string;
		selectedTime: string;
		selectedPax: any;
		selectedVariantId: string;
		selectedTourId: any;
		signal?: AbortSignal;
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
			signal,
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
				if (signal?.aborted) {
					return {
						message: ERROR_MESSAGES.USER_ABORTED,
					};
				}

				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				return null;
			});
	};
