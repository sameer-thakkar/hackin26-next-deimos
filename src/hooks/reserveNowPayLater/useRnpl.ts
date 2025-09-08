import { useCallback, useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { trackEvent } from 'Utils/analytics';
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
import {
	getCheckoutMetadataById,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

import { setReserveNowPayLater } from 'Actions/booking';

type TGetChargedOnDate<T extends boolean> = T extends true
	? { chargeDate: string; chargeTime: string }
	: string;

/**
 * Type for cancellation policy info returned by the API.
 */
export type TCancellationPolicy = {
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

export const useRnpl = (shouldTrack = false) => {
	const isDesktop = PlatformUtils.isDesktop();
	const dispatch = useDispatch();
	const {
		selectedDate,
		product,
		selectedTourId,
		booking,
		checkoutMetadata,
		id,
	} = useBookingState();
	const hasSingleVariant = !hasMultipleAvailableVariants(product);
	const { asPath } = useRouter();
	const isCheckoutPage = asPath?.includes('checkout');
	const isSelectPage = asPath?.includes('select');
	const isPaxSelectionMwebPage =
		!isDesktop && asPath?.includes('/select/pax/');
	const isRetryPage = asPath?.includes('/retry-payment/');

	const { lang, cancellationPolicyInfo } = useSelector(
		(state: RootStateOrAny) => ({
			lang: getCurrentLanguageCode(state),
			cancellationPolicyInfo: getCheckoutMetadataById({
				state,
				id,
			}) as Record<string, TCancellationPolicy>,
		}),
	);
	const differenceBetweenSelectedAndCurrentDate =
		countNoOfDaysFromToday(selectedDate);

	const leadTime = Number(product?.bnpl?.minLeadTimeHours ?? 0) / 24;
	const isExperienceEligibleForPayLater = product?.bnpl?.eligible && leadTime;
	const isLeadTimeConditionMet =
		differenceBetweenSelectedAndCurrentDate >= leadTime;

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
		if (shouldTrack && isExperienceEligibleForPayLater) {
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
				selectedTourCancellationPolicy?.cancellationPolicy
					?.cancellable && selectedTourCancellationPolicy?.bnpl
			);
		},
		[cancellationPolicyInfo, getTourIdToCheck],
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
