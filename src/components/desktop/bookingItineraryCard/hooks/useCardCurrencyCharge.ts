import { useEffect } from 'react';
import { CurrencyDecisionSource } from 'src/types/booking';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	getBillableCurrency,
	getCurrency,
	getCurrencyDecisionSource,
	getUserBillablePriceV2,
} from 'Utils/breakupUtils';
import { getBreakup } from 'Utils/stateUtils';

import type { TRootState } from 'ReduxTypes/rootState';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const ALLOWED_CURRENCIES = ['USD', 'GBP', 'EUR'];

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
		cardCurrencyChargeExperiment,
		cardCurrency,
		billableCurrency,
	} = useAppSelector((state: TRootState) => {
		const breakup = getBreakup(state);
		const selectedCurrency = getCurrency(breakup)?.code;
		const billableCurrency = getBillableCurrency(breakup)?.code;
		const finalPayableCurrency = getUserBillablePriceV2(breakup)?.currency;
		const cardCurrency = getUserBillablePriceV2(breakup)?.cardCurrency;
		const currencyDecisionSource = getCurrencyDecisionSource(breakup);
		const cardCurrencyChargeExperiment =
			state?.experiments?.experiments?.[
				EXPERIMENT_NAMES.CARD_CURRENCY_CHARGE_EXPERIMENT
			];
		return {
			selectedCurrency,
			finalPayableCurrency,
			currencyDecisionSource,
			cardCurrencyChargeExperiment,
			cardCurrency,
			billableCurrency,
		};
	});

	const isCardCurrencyChargeExperimentTreatment =
		cardCurrencyChargeExperiment === VARIANTS.TREATMENT;

	useEffect(() => {
		const isCardCurrencySupported = cardCurrency
			? ALLOWED_CURRENCIES.includes(cardCurrency)
			: false;

		if (!isCardCurrencySupported) {
			return;
		}

		const isCardCurrencyDifferentFromDestinationCurrency =
			cardCurrency !== billableCurrency;

		if (!isCardCurrencyDifferentFromDestinationCurrency) {
			return;
		}

		const isUserUnderIPAddressCheck =
			currencyDecisionSource === CurrencyDecisionSource.IP_COUNTRY;

		if (isUserUnderIPAddressCheck) {
			return;
		}

		if (
			cardCurrencyChargeExperiment &&
			!skipExperimentTracking &&
			finalPayableCurrency &&
			selectedCurrency &&
			currencyDecisionSource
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
		cardCurrency,
		billableCurrency,
	]);

	return {
		isCardCurrencyChargeExperimentTreatment,
		cardCurrencyChargeExperiment,
	};
};
