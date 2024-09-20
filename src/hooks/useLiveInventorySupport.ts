import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCookie } from 'nookies';

import { trackEvent } from 'Utils/analytics';
import { sendException } from 'Utils/coralogix/log';
import dayjs from 'Utils/dayjsUtil';
import { getPostRequest } from 'Utils/fetchUtils';
import fetch from 'Utils/fetchWrapper';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchPricingForRange } from 'Thunks/pricing';

import {
	COOKIE,
	COOKIE_DELIMITER,
	LOG_CATEGORIES,
	LOG_LEVELS,
	TIME,
} from 'Constants/constants';

import { useCookies } from './useCookies';

export type LiveInventoryPropsType = {
	tourId: string;
	inventoryLocalDate: string;
	inventoryLocalTime: string;
	bookingFlowType?: 'VARIANT';
	paxToCountMap: Record<string, number>;
};

export const useLiveInventorySupport = ({
	tourGroupId,
}: {
	tourGroupId: number | string;
}) => {
	const dispatch = useDispatch();
	const [isLiveInventoryCheckInProgress, updateLiveInventoryProgress] =
		useState(false);
	const hostName = useSelector(state => getApiCDNBaseUrl({ state }));
	const cookies = useCookies();

	const cacheFailedTourGroup = useCallback(() => {
		const liveInventoryCookie = cookies?.[COOKIE.LIVE_INVENTORY];
		const liveInventoryFailedIds = liveInventoryCookie
			? liveInventoryCookie.split(COOKIE_DELIMITER)
			: [];
		const stringifiedTourGroupId = `${tourGroupId}`;

		if (!liveInventoryFailedIds.includes(stringifiedTourGroupId)) {
			liveInventoryFailedIds.push(stringifiedTourGroupId);

			const appendedLiveInventoryFailedIds =
				liveInventoryFailedIds.length === 1
					? stringifiedTourGroupId
					: liveInventoryFailedIds.join(COOKIE_DELIMITER);

			setCookie(
				null,
				COOKIE.LIVE_INVENTORY,
				appendedLiveInventoryFailedIds,
				{
					maxAge: 5 * TIME.SECONDS_IN_MINUTE,
					httpOnly: false,
					path: '/',
					secure: true,
				},
			);
		}
	}, [cookies, tourGroupId]);

	const requestLiveInventoryCheckByProduct = useCallback(
		async (tours: LiveInventoryPropsType[]) => {
			updateLiveInventoryProgress(true);
			const url = `${hostName}/api/v1/live-inventory`;
			const request = getPostRequest({
				tourGroupId,
				tours,
			});

			try {
				const response = await fetch(url, request);
				const responseJson = await response.json();
				const shouldFetchInventoryFromDb =
					responseJson.success === false;

				if (shouldFetchInventoryFromDb) {
					cacheFailedTourGroup();
				}

				return shouldFetchInventoryFromDb;
			} catch (e) {
				sendException({
					exception: 'live-inventory api exception',
					hint: {
						extra: {
							url,
							request,
							error: e,
						},
					},
					title: 'LIVE_INVENTORY_API_EXCEPTION',
					categoty: LOG_CATEGORIES.API_ERROR,
					methodName: 'useLiveInventorySupport',
				});
			} finally {
				updateLiveInventoryProgress(false);
			}
		},
		[cacheFailedTourGroup, hostName, tourGroupId],
	);

	const fetchNonCachedInventoryForCombos = useCallback(
		({
			tourIds,
			tours,
			variantId,
		}: {
			tourIds: string[];
			tours: LiveInventoryPropsType[];
			variantId?: string;
		}) => {
			const calendarAPIFetchPromises = tourIds.map((tourId: any) =>
				dispatch(
					fetchCalendarInventories({
						id: tourGroupId,
						tourId,
						shouldFetchLiveInventory: true,
						variantId,
					}),
				),
			);
			calendarAPIFetchPromises.push(
				dispatch(
					fetchCalendarInventories({
						id: tourGroupId,
						shouldFetchLiveInventory: true,
						variantId,
					}),
				),
			);

			// Resolving the earliest date for "fromDate" and the utmost date for "toDate".
			const dateRange = tours.reduce(
				(
					acc: { fromDate?: string; toDate?: string } | null,
					{ inventoryLocalDate }: LiveInventoryPropsType,
				) => {
					const dateRange = getDateWeekRange({
						selectedDate: inventoryLocalDate,
					});

					if (!acc) {
						return dateRange;
					}

					const fromDate = dayjs(acc.fromDate).isBefore(
						dateRange.fromDate,
					)
						? acc.fromDate
						: dateRange.fromDate;

					const toDate = dayjs(acc.toDate).isBefore(dateRange.toDate)
						? dateRange.toDate
						: acc.toDate;

					return {
						fromDate,
						toDate,
					};
				},
				null,
			);

			return Promise.all([
				...calendarAPIFetchPromises,
				dispatch(
					fetchPricingForRange({
						productId: tourGroupId,
						flushExistingInventories: true,
						shouldFetchLiveInventory: true,
						variantId,
						...(dateRange ?? {}),
					}),
				),
			]);
		},
		[dispatch, tourGroupId],
	);

	const fetchNonCachedInventory = useCallback(
		({ selectedDate }: { selectedDate: string }) => {
			const dateRange = getDateWeekRange({ selectedDate });

			dispatch(
				fetchCalendarInventories({
					id: tourGroupId,
					shouldFetchLiveInventory: true,
				}),
			);

			dispatch(
				fetchPricingForRange({
					productId: tourGroupId,
					flushExistingInventories: true,
					shouldFetchLiveInventory: true,
					selectedDate,
					...dateRange,
				}),
			);
		},
		[dispatch, tourGroupId],
	);

	const trackLiveInventoryEvent = useCallback(
		({
			tourId,
			variantId,
			tourIds,
		}: {
			tourId?: string;
			variantId?: string;
			tourIds?: string[];
		}) =>
			trackEvent({
				eventName: 'Error Viewed',
				'Error Reason':
					'Live inventory failure - slot is not available anymore',
				'Tour ID': tourId,
				'Variant ID': variantId,
				tourIds,
			}),
		[],
	);

	return {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventory,
		fetchNonCachedInventoryForCombos,
		trackLiveInventoryEvent,
	};
};
