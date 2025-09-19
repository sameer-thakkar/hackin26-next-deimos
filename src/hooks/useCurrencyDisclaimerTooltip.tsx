import { useCallback, useEffect, useState } from 'react';
import { read, write } from 'src/utils/localStorageUtils';

import {
	CURRENCY_TOOLTIP_LOCAL_STORAGE_KEY,
	MEXICO_COUNTRY_CODE,
} from 'Constants/constants';
import { USD_CURRENCY_CODE } from 'Constants/currency';

export const useCurrencyDisclaimerTooltip = (
	countryCode: string,
	currency: string,
) => {
	const [showTooltip, setShowTooltip] = useState(false);

	useEffect(() => {
		const isTooltipShown = read(CURRENCY_TOOLTIP_LOCAL_STORAGE_KEY, false);
		setShowTooltip(
			!isTooltipShown &&
				countryCode === MEXICO_COUNTRY_CODE &&
				currency === USD_CURRENCY_CODE,
		);
	}, [countryCode, currency]);

	const setTooltipShown = useCallback(() => {
		write(CURRENCY_TOOLTIP_LOCAL_STORAGE_KEY, true);
	}, []);

	return { showTooltip, setTooltipShown };
};
