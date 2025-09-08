import { useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { CurrencyDecisionSource } from 'src/types/booking';

import { trackEvent } from 'Utils/analytics';
import { getCurrencyDecisionSource } from 'Utils/breakupUtils';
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
	const currencyDecisionSource = useSelector((state: any) =>
		getCurrencyDecisionSource(getBreakup(state)),
	);

	const cardCurrencyChargeExperiment = useSelector(
		(state: RootStateOrAny) =>
			state?.experiments?.experiments?.[
				EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT
			],
	);

	const isCardCurrencyChargeExperimentTreatment =
		cardCurrencyChargeExperiment === VARIANTS.TREATMENT;

	useEffect(() => {
		if (
			currencyDecisionSource ===
				CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY &&
			cardCurrencyChargeExperiment &&
			!skipExperimentTracking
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
			});
		}
	}, [
		currencyDecisionSource,
		cardCurrencyChargeExperiment,
		skipExperimentTracking,
		hasFeeDiscountSection,
	]);

	return { isCardCurrencyChargeExperimentTreatment };
};
