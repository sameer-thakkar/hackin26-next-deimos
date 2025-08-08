import { useCallback, useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { trackEvent } from 'Utils/analytics';
import { getFirstTourTimeFromInventory } from 'Utils/bookingFlowUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import {
	countNoOfDaysFromToday,
	formatTimeSuffix,
	getDurationInHours,
	getHumanReadableDate,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCancellationPolicyString,
	hasMultipleAvailableVariants,
} from 'Utils/productUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import type { TTourIdRequestTypes } from 'Thunks/checkoutMetadata';
import { triggerFetchCancellationPolicy } from 'Thunks/checkoutMetadata';
import { setReserveNowPayLater } from 'Actions/booking';

import { FLEXIBLE_START_TIME } from 'Constants/constants';

type TCancellationPolicy = {
	cancellationPolicy: {
		cancellable: boolean;
		cancellableUpTo: number;
	};
	bnpl: {
		scheduledCharge: {
			timestampUTC: string;
			timestampLocal: {
				timestamp: string;
				timezone: string;
			};
		};
	};
};

type TGetChargedOnDate<T extends boolean> = T extends true
	? { chargeDate: string; chargeTime: string }
	: string;

export const useRnpl = (shouldTrack = false) => {
	const isDesktop = PlatformUtils.isDesktop();
	const dispatch = useDispatch();
	const {
		selectedDate,
		selectedTime,
		product,
		selectedTourId,
		booking,
		checkoutMetadata,
		id,
		pricing,
	} = useBookingState();
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const { asPath } = useRouter();
	const isCheckoutPage = asPath?.includes('checkout');
	const isSelectPage = asPath?.includes('select');
	const isPaxSelectionMwebPage =
		!isDesktop && asPath?.includes('/select/pax/');
	const isRetryPage = asPath?.includes('/retry-payment/');
	const tourIds = pricing?.tourIds ?? [];

	const { state, lang } = useSelector((state: RootStateOrAny) => ({
		lang: getCurrentLanguageCode(state),
		state,
	}));
	const differenceBetweenSelectedAndCurrentDate =
		countNoOfDaysFromToday(selectedDate);

	const leadTime = Number(product?.bnpl?.minLeadTimeHours ?? 0) / 24;
	const isExperienceEligibleForPayLater = product?.bnpl?.eligible && leadTime;
	const isLeadTimeConditionMet =
		differenceBetweenSelectedAndCurrentDate >= leadTime;
	const shouldFetchCancellationPolicy =
		isExperienceEligibleForPayLater && isLeadTimeConditionMet;

	const fetchCancellationPolicy = async () => {
		try {
			const requestObject: TTourIdRequestTypes[] = tourIds.reduce(
				(acc: TTourIdRequestTypes[], tourId: string | number) => {
					const date = selectedDate;
					const timeFromInventory = getFirstTourTimeFromInventory({
						pricing,
						tourId,
						selectedDate,
					});

					const time =
						(isCheckoutPage || isRetryPage) &&
						Number(tourId) === Number(selectedTourId) &&
						selectedTime &&
						selectedTime !== FLEXIBLE_START_TIME
							? selectedTime
							: timeFromInventory;

					if (date && time) {
						acc.push({
							tourId: Number(tourId),
							date,
							time,
						});
					}

					return acc;
				},
				[],
			);

			if (!requestObject.length) {
				return Promise.resolve([]);
			}

			const response = await triggerFetchCancellationPolicy({
				requestArray: requestObject,
				state,
				additionalParams: {
					tourGroupId: product?.id,
				},
			});

			const responseJson = await response.json();

			return responseJson?.checkoutPageInfoItems;
		} catch {
			return Promise.resolve([]);
		}
	};

	const { data: cancellationPolicyInfo = {}, fetchStatus } = useQuery({
		enabled: shouldFetchCancellationPolicy,
		queryKey: [
			QUERY_KEYS.CANCELLATION_POLICY,
			tourIds,
			selectedDate,
			selectedTime,
			isCheckoutPage,
			isSelectPage,
			pricing?.fromDate, // this is mandatory to re-fetch if inventory api is triggered for far future dates
			pricing?.toDate, // this is mandatory to re-fetch if inventory api is triggered for far future dates
		],
		refetchOnWindowFocus: false,
		keepPreviousData: true,
		retry: 1,
		queryFn: fetchCancellationPolicy,
		select: (data: any): Record<number, TCancellationPolicy> =>
			data.reduce(
				(
					acc: Record<number, TCancellationPolicy>,
					item: Record<string, TCancellationPolicy> & {
						tourId: number;
					},
				) => ({
					...acc,
					[item.tourId]: {
						cancellationPolicy: item.cancellationPolicy,
						bnpl: item.bnpl,
					},
				}),
				{},
			),
	});

	// reset booking state on select page
	useEffect(() => {
		if (isSelectPage) {
			dispatch(
				setReserveNowPayLater({
					id,
					isReserveNowPayLaterSelected: false,
				}),
			);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSelectPage]);

	const trackEventForRnplStatus = (
		isSelectedDateHasAtleastOneBnplTour: boolean,
	) => {
		trackEvent({
			eventName: 'BNPL Status Toggled',
			'Is Lead Time Condition Met': isLeadTimeConditionMet,
			Status: isSelectedDateHasAtleastOneBnplTour
				? 'Available'
				: 'Unavailable',
		});
	};

	//track when shouldFetchCancellationPolicy is true
	useEffect(() => {
		if (
			shouldTrack &&
			isExperienceEligibleForPayLater &&
			fetchStatus === 'idle' &&
			shouldFetchCancellationPolicy &&
			Object.keys(cancellationPolicyInfo)?.length > 0
		) {
			const isSelectedDateHasAtleastOneBnplTour = () =>
				Object.values(cancellationPolicyInfo).some(item => item.bnpl);
			const isSelectedTourIdHasBnpl = () =>
				!!cancellationPolicyInfo?.[selectedTourId]?.bnpl;

			trackEventForRnplStatus(
				isCheckoutPage
					? isSelectedTourIdHasBnpl()
					: isSelectedDateHasAtleastOneBnplTour(),
			);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cancellationPolicyInfo]);

	// track when shouldFetchCancellationPolicy is false
	useEffect(() => {
		if (
			shouldTrack &&
			isExperienceEligibleForPayLater &&
			!shouldFetchCancellationPolicy
		) {
			trackEventForRnplStatus(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedDate]);

	const getTourIdToCheck = useCallback(
		(tourId?: string | number) =>
			isCheckoutPage ||
			isPaxSelectionMwebPage ||
			hasSingleVariant ||
			isRetryPage
				? selectedTourId
				: tourId,
		[
			hasSingleVariant,
			isCheckoutPage,
			isPaxSelectionMwebPage,
			selectedTourId,
			isRetryPage,
		],
	);

	const isReserveNowPayLaterFlowEnabled = useCallback(
		(tourId?: string | number) => {
			const tourIdToCheck = getTourIdToCheck(tourId);

			const selectedTourCancellationPolicy =
				cancellationPolicyInfo?.[tourIdToCheck];

			return !!(
				shouldFetchCancellationPolicy &&
				selectedTourCancellationPolicy?.cancellationPolicy
					?.cancellable &&
				selectedTourCancellationPolicy?.bnpl
			);
		},
		[
			cancellationPolicyInfo,
			getTourIdToCheck,
			shouldFetchCancellationPolicy,
		],
	);

	const getCanellationText = useCallback(
		(tourId?: string | number) => {
			const tourIdToCheck = getTourIdToCheck(tourId);

			const selectedTourCancellationPolicy =
				cancellationPolicyInfo?.[tourIdToCheck];

			const cancellableUpto =
				selectedTourCancellationPolicy?.cancellationPolicy
					?.cancellableUpTo;

			return `${getDurationInHours(cancellableUpto)}`;
		},
		[cancellationPolicyInfo, getTourIdToCheck],
	);

	const getAmendableDateAndTime = () => {
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});

		const { amendableDate, amendableTime } = getCancellationPolicyString({
			cancellationPolicy,
			ticketValidity,
			booking,
			isBookingFlow: true,
			returnValuesInsteadOfString: true,
		} as any);

		return {
			amendableDate: amendableDate ?? 0,
			amendableTime: formatTimeSuffix(amendableTime ?? '0'),
		};
	};

	const getChargedOnDate = useCallback(
		<T extends boolean>(
			tourId?: string | number,
			valuesInsteadOfString: T = false as T,
		): TGetChargedOnDate<T> => {
			const dateFormat = lang === 'de' ? 'DD. MMM YYYY' : 'MMM DD, YYYY';
			const tourIdToCheck = getTourIdToCheck(tourId);

			const chargeOnUnFormatted =
				cancellationPolicyInfo?.[tourIdToCheck]?.bnpl?.scheduledCharge
					?.timestampLocal?.timestamp;

			const [date, time] = chargeOnUnFormatted?.split('T') ?? [];
			const humanReadableDate = getHumanReadableDate(
				date,
				lang,
				dateFormat,
			);
			const humanReadableTime = getHumanReadableTime(time);

			if (valuesInsteadOfString) {
				return {
					chargeDate: humanReadableDate ?? 0,
					chargeTime: (humanReadableTime ?? '0') as string,
				} as TGetChargedOnDate<T>;
			}

			return `${humanReadableDate}, ${humanReadableTime}` as TGetChargedOnDate<T>;
		},
		[cancellationPolicyInfo, getTourIdToCheck, lang],
	);

	const pricePayableToday = formatPrice(0, product?.currency);

	return {
		tourgroupId: id,
		pricePayableToday,
		cancellationPolicyInfo,
		hasSingleVariant,
		isReserveNowPayLaterFlowEnabled,
		getCanellationText,
		getAmendableDateAndTime,
		getChargedOnDate,
	};
};
