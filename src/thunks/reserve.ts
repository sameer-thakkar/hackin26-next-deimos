import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { receiveSessionKey, reserveSeats } from 'Actions/reserve';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { ERROR_MESSAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const fetchReserveSessionKey =
	({
		id,
		selectedDate,
		selectedTime,
		selectedPax,
		selectedVariantId,
		selectedTourId,
		params,
		isExternalSeatmap = false,
		handleExternalSeatmap,
		signal,
	}: {
		id: string;
		selectedDate: string;
		selectedTime: string;
		selectedPax: any;
		selectedVariantId: string;
		selectedTourId: any;
		params?: any;
		isExternalSeatmap?: boolean;
		handleExternalSeatmap?: any;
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
				...(params ? { params } : {}),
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
				...(params ? { params } : {}),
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

				if (isExternalSeatmap) {
					handleExternalSeatmap();
				}
			})
			.catch(err => {
				if (signal?.aborted) {
					return {
						message: ERROR_MESSAGES.USER_ABORTED,
					};
				}
				if (isExternalSeatmap)
					notify.show(
						strings.EXTERNAL_SEATMAP.RESERVATION_FAILED,
						'error',
						3000,
					);
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				return null;
			});
	};
