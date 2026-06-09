import { notify } from 'Components/common/notify';
import { getTourGroupIdFromState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getBaseRequestOptions, getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import {
	receiveCheckoutMetadata,
	requestCheckoutMetadata,
} from 'Actions/checkoutMetadata';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import type { TAppDispatch, TRootState } from 'ReduxTypes/rootState';

export interface TTourIdRequestTypes {
	tourId: number;
	date: string;
	time: string;
}

interface TfetchCheckoutMetadataParams {
	id: string;
	requestArray: Array<TTourIdRequestTypes>;
	additionalParams?: Record<string, any>;
}

const triggerFetchCancellationPolicy = ({
	requestArray,
	state,
	additionalParams,
}: {
	requestArray: Array<TTourIdRequestTypes>;
	state: TRootState;
	additionalParams?: Record<string, any>;
}) => {
	const url = `${getApiBaseUrl()}/api/v1/checkout-page-info`;
	const lang: string = getCurrentLanguageCode(state);

	const baseOptions = getPostRequest({
		language: lang.toUpperCase(),
		checkoutBookingComponents: requestArray,
		...(additionalParams ?? {}),
	});
	const options = getBaseRequestOptions(state, baseOptions);

	return fetch(url, options);
};

export const fetchCheckoutMetadata =
	({ id, requestArray }: TfetchCheckoutMetadataParams) =>
	(dispatch: TAppDispatch, getState: () => TRootState) => {
		const url = `${getApiBaseUrl()}/api/v1/checkout-page-info`;
		// Prevent any "Malformed request" i.e. request without any of - tourId, date or time.
		if (
			!requestArray.length ||
			requestArray.some(
				({ tourId, date, time }) => !tourId || !date || !time,
			)
		)
			return Promise.resolve();
		dispatch(requestCheckoutMetadata({ id }));

		const tourGroupId = id ?? getTourGroupIdFromState(getState());

		return triggerFetchCancellationPolicy({
			requestArray,
			state: getState(),
			additionalParams: {
				tourGroupId,
			},
		})
			.then(response => response.json())
			.then(json => {
				const { checkoutPageInfoItems } = json;
				dispatch(
					receiveCheckoutMetadata({
						id,
						payload: checkoutPageInfoItems,
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
			});
	};
