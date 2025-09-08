import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import type { Booking } from 'src/types/booking';
import type { BreakupResponse } from 'src/types/breakup';
import type { Pricing } from 'src/types/pricing';

import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';

import { isSeatmap } from 'Utils/bookingFlowUtils';
import { getBreakupFetchingStatus } from 'Utils/stateUtils';

import type { TInsuranceConfig } from '../types';
import {
	extractCancellationInsurancePremium,
	extractCancellationInsurancePremiumFromSeatmapBreakup,
	fetchSeatmapBreakupJSON,
	getBreakupJson,
} from '../utils';

export const useInsurancePremium = ({
	isChecked,
	selectedTIDVIDInsuranceConfig,
	productId,
	booking,
	pricing,
	breakup,
	insuranceConfigs,
	disableFetch,
}: {
	isChecked: boolean;
	selectedTIDVIDInsuranceConfig: TInsuranceConfig | null;
	productId: string;
	booking: Booking;
	pricing: Pricing;
	breakup: BreakupResponse;
	insuranceConfigs: TInsuranceConfig[];
	disableFetch?: boolean;
}) => {
	const [insurancePremium, setInsurancePremium] = useState<number | null>(
		null,
	);
	const isFetchingBreakup = useSelector(getBreakupFetchingStatus);
	const cardBin = useSelector((state: any) => state?.paymentCard?.cardBin);
	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		skipExperimentTracking: true,
	});
	const deviceStore = useSelector(
		(state: RootStateOrAny) => state?.deviceStore,
	);
	const promoStore = useSelector(
		(state: RootStateOrAny) => state?.promoStore,
	);

	const isSeatmapProduct = isSeatmap(pricing);

	const extractInsurancePremium = isSeatmapProduct
		? extractCancellationInsurancePremiumFromSeatmapBreakup
		: extractCancellationInsurancePremium;

	const insurancePremiumFromBreakup = extractInsurancePremium(breakup);

	// When a breakup fetch is triggered externally (by PAX change etc) and insurance is not opted in,
	// we fetch breakup again with insurance payload to get the insurance premium
	useEffect(() => {
		if (
			!selectedTIDVIDInsuranceConfig ||
			insurancePremiumFromBreakup || // If insurance premium is already present in breakup, no need to fetch again
			isFetchingBreakup ||
			disableFetch
		) {
			return;
		}

		const abortController = new AbortController();

		const fetchBreakupJSON = isSeatmapProduct
			? fetchSeatmapBreakupJSON
			: getBreakupJson;

		const getBreakupResponse = async () =>
			await fetchBreakupJSON({
				id: Number(productId),
				booking,
				pricing,
				breakup,
				deviceStore,
				insuranceConfigs,
				promoStore,
				abortController,
				cardBin: isCardCurrencyChargeExperimentTreatment
					? cardBin
					: undefined,
			});

		getBreakupResponse().then(breakupResponse => {
			if (breakupResponse)
				setInsurancePremium(extractInsurancePremium(breakupResponse));
		});

		return () => {
			abortController.abort();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isFetchingBreakup, isChecked, insurancePremiumFromBreakup, cardBin]);

	const finalInsurancePremium =
		isChecked && !isFetchingBreakup
			? insurancePremiumFromBreakup
			: insurancePremium;

	return { insurancePremium: finalInsurancePremium };
};
