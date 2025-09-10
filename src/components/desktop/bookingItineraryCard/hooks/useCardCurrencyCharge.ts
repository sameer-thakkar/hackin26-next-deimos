import { useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';

import { trackEvent } from 'Utils/analytics';
import {
	getCurrency,
	getCurrencyDecisionSource,
	getUserBillablePriceV2,
} from 'Utils/breakupUtils';
import { getBreakup } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

interface UseCardCurrencyChargeProps {
	hasFeeDiscountSection?: boolean;
	skipExperimentTracking?: boolean;
}

export const useCardCurrencyCharge = ({
	hasFeeDiscountSection = false,
	skipExperimentTracking = false,
}: UseCardCurrencyChargeProps) => {
	const {
		currencyDecisionSource,
		selectedCurrency,
		finalPayableCurrency,
		cardBin,
		cardCurrencyChargeExperiment,
	} = useSelector((state: RootStateOrAny) => {
		const breakup = getBreakup(state);
		const selectedCurrency = getCurrency(breakup)?.code;
		const finalPayableCurrency = getUserBillablePriceV2(breakup)?.currency;
		const currencyDecisionSource = getCurrencyDecisionSource(breakup);
		const cardBin = state?.paymentCard?.cardBin;
		const cardCurrencyChargeExperiment =
			state?.experiments?.experiments?.[
				EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT
			];
		return {
			selectedCurrency,
			finalPayableCurrency,
			currencyDecisionSource,
			cardBin,
			cardCurrencyChargeExperiment,
		};
	});

	const isCardCurrencyChargeExperimentTreatment =
		cardCurrencyChargeExperiment === VARIANTS.TREATMENT;

	useEffect(() => {
		if (
			cardCurrencyChargeExperiment &&
			!skipExperimentTracking &&
			finalPayableCurrency &&
			selectedCurrency &&
			currencyDecisionSource &&
			cardBin
		) {
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.USER_CARD_CURRENCY_CHARGE
						.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					cardCurrencyChargeExperiment,
				[ANALYTICS_PROPERTIES.USER_CARD_CURRENCY_CHARGE
					.IS_DISCOUNTED_TOUR]: hasFeeDiscountSection,
				[ANALYTICS_PROPERTIES.USER_CARD_CURRENCY_CHARGE
					.DECISION_SOURCE]: currencyDecisionSource,
				[ANALYTICS_PROPERTIES.USER_CARD_CURRENCY_CHARGE
					.SELECTED_CURRENCY]: selectedCurrency,
				[ANALYTICS_PROPERTIES.USER_CARD_CURRENCY_CHARGE
					.PAYABLE_CURRENCY]: finalPayableCurrency,
			});
		}
	}, [
		currencyDecisionSource,
		cardCurrencyChargeExperiment,
		skipExperimentTracking,
		hasFeeDiscountSection,
		selectedCurrency,
		finalPayableCurrency,
		cardBin,
	]);

	return { isCardCurrencyChargeExperimentTreatment };
};
