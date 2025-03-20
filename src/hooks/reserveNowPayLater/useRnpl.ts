import { useCallback, useMemo } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { getFirstTourTimeFromInventory } from 'Utils/bookingFlowUtils';
import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { countNoOfDaysFromToday, getDurationInHours } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCancellationPolicyString } from 'Utils/productUtils';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getSandboxID } from 'Utils/stateUtils';

import type { TTourIdRequestTypes } from 'Thunks/checkoutMetadata';
import { triggerFetchCancellationPolicy } from 'Thunks/checkoutMetadata';

import { RESERVE_NOW_PAY_LATER_ALLOWED_TGIDS } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

type TCancellationPolicy = {
	cancellable: boolean;
	cancellableUpTo: number;
};

export const useRnpl = () => {
	const isDesktop = PlatformUtils.isDesktop();
	const {
		selectedDate,
		product,
		selectedTourId,
		booking,
		checkoutMetadata,
		id,
		pricing,
	} = useBookingState();
	const { asPath } = useRouter();
	const isCheckoutPage = asPath?.includes('checkout');
	const isPaxSelectionMwebPage =
		!isDesktop && asPath?.includes('/select/pax/');
	const tourIds = pricing?.tourIds ?? [];
	const { hsid, state } = useSelector((state: RootStateOrAny) => ({
		hsid: getSandboxID(state),
		state,
	}));
	const differenceBetweenSelectedAndCurrentDate =
		countNoOfDaysFromToday(selectedDate);

	const isExperiencePartOfTheExperiment = useMemo(
		() => RESERVE_NOW_PAY_LATER_ALLOWED_TGIDS.includes(Number(id)),
		[id],
	);

	const shouldFetchCancellationPolicy =
		isExperiencePartOfTheExperiment &&
		differenceBetweenSelectedAndCurrentDate >= 4;

	const fetchCancellationPolicy = async () => {
		try {
			const requestObject: TTourIdRequestTypes[] = tourIds.reduce(
				(acc: TTourIdRequestTypes[], tourId: string | number) => {
					const date = selectedDate;
					const time = getFirstTourTimeFromInventory({
						pricing,
						tourId,
						selectedDate,
					});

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
			});

			const responseJson = await response.json();

			return responseJson?.checkoutPageInfoItems;
		} catch {
			return Promise.resolve([]);
		}
	};

	const { data: cancellationPolicyInfoBasedOnTourId = {} } = useQuery({
		enabled: shouldFetchCancellationPolicy,
		queryKey: [QUERY_KEYS.CANCELLATION_POLICY, tourIds, selectedDate],
		refetchOnWindowFocus: false,
		staleTime: 1000 * 60 * 60 * 2,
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
					[item.tourId]: item.cancellationPolicy,
				}),
				{},
			),
	});

	const { maxCancellableUpto, minCancellableUpto } = useMemo(() => {
		let minCancellableUpto: number | null = null;
		let maxCancellableUpto: number | null = null;

		Object.keys(cancellationPolicyInfoBasedOnTourId).forEach(tourId => {
			const { cancellableUpTo, cancellable } =
				cancellationPolicyInfoBasedOnTourId[Number(tourId)];

			if (cancellable) {
				if (
					!minCancellableUpto ||
					cancellableUpTo < minCancellableUpto
				) {
					minCancellableUpto = cancellableUpTo;
				}

				if (
					!maxCancellableUpto ||
					cancellableUpTo > maxCancellableUpto
				) {
					maxCancellableUpto = cancellableUpTo;
				}
			}
		});

		return {
			minCancellableUpto,
			maxCancellableUpto,
		};
	}, [cancellationPolicyInfoBasedOnTourId]);

	const hasCancellationInfo =
		typeof minCancellableUpto === 'number' ||
		typeof maxCancellableUpto === 'number';

	const shouldTrackReserveNowPayLater = !!(
		shouldFetchCancellationPolicy && hasCancellationInfo
	);

	const experimentVariant = isDesktop
		? getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.RESERVE_NOW_PAY_LATER_DWEB,
				hsid,
				true,
		  )
		: getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.RESERVE_NOW_PAY_LATER_MWEB,
				hsid,
				true,
		  );

	const isReserveNowPayLaterFlowEnabled =
		shouldTrackReserveNowPayLater &&
		experimentVariant === VARIANTS.TREATMENT &&
		!!(isCheckoutPage || isPaxSelectionMwebPage
			? cancellationPolicyInfoBasedOnTourId?.[selectedTourId]?.cancellable
			: true);

	const getCanellationText = useCallback(
		() => `${getDurationInHours(minCancellableUpto as unknown as number)}`,

		[minCancellableUpto],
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

		return getCancellationPolicyString({
			cancellationPolicy,
			ticketValidity,
			booking,
			isBookingFlow: true,
			returnValuesInsteadOfString: true,
		} as any);
	};

	const pricePayableToday = formatPrice(0, product?.currency);

	return {
		pricePayableToday,
		isReserveNowPayLaterFlowEnabled,
		shouldTrackReserveNowPayLater,
		getCanellationText,
		getAmendableDateAndTime,
		hsid,
		cancellationPolicyInfoBasedOnTourId,
		cancellableUpto: minCancellableUpto,
	};
};
