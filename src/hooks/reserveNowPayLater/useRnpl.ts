import { useCallback, useMemo } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import {
	getCancellationPolicyByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { countNoOfDaysFromToday, getDurationInHours } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCancellationPolicyString } from 'Utils/productUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { RESERVE_NOW_PAY_LATER_ALLOWED_TGIDS } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

export const useRnpl = () => {
	const isDesktop = PlatformUtils.isDesktop();
	const {
		selectedDate,
		product,
		selectedTourId,
		booking,
		checkoutMetadata,
		id,
	} = useBookingState();
	const { cancellableUpTo, cancellable } =
		product?.cancellationPolicyV2 ?? product?.cancellationPolicy ?? {};
	const { hsid } = useSelector((state: RootStateOrAny) => ({
		hsid: getSandboxID(state),
	}));
	const differenceBetweenSelectedAndCurrentDate =
		countNoOfDaysFromToday(selectedDate);

	const getCanellationText = useCallback(
		() => `${getDurationInHours(cancellableUpTo)}`,
		[cancellableUpTo],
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

	const isExperiencePartOfTheExperiment = useMemo(
		() => RESERVE_NOW_PAY_LATER_ALLOWED_TGIDS.includes(Number(id)),
		[id],
	);

	const shouldTrackReserveNowPayLater = !!(
		isExperiencePartOfTheExperiment &&
		differenceBetweenSelectedAndCurrentDate >= 4 &&
		cancellable &&
		cancellableUpTo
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
		experimentVariant === VARIANTS.TREATMENT;

	const pricePayableToday = formatPrice(0, product?.currency);

	return {
		pricePayableToday,
		isReserveNowPayLaterFlowEnabled,
		shouldTrackReserveNowPayLater,
		getCanellationText,
		getAmendableDateAndTime,
		hsid,
	};
};
