import { shallowEqual, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { useCurrencyDisclaimerTooltip } from 'Hooks/useCurrencyDisclaimerTooltip';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCountryCode,
	getCurrentCurrency,
} from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { currencyTooltipStyles, mobileTooltipPointerStyles } from './styles';
import type { TCurrencyDisclaimerTooltip } from './types';

const Tooltip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'Tooltip' */
			'@headout/espeon/components/Tooltip'
		).then(mod => mod.Tooltip),
	{
		ssr: false,
	},
);

export const CurrencyDisclaimerTooltip = ({
	isMobile = false,
}: TCurrencyDisclaimerTooltip) => {
	const { currentCountryCode, currency } = useSelector((state: any) => {
		const currencyCode = getCurrentCurrency(state);
		const currentCityCode = getCurrentCityCode(state);
		const citiesMap = getCitiesMap(state);
		return {
			currentCountryCode: getCurrentCountryCode(state),
			currency:
				currencyCode ||
				citiesMap?.[currentCityCode]?.country?.currency?.code ||
				'USD',
		};
	}, shallowEqual);

	const { showTooltip, setTooltipShown } = useCurrencyDisclaimerTooltip(
		currentCountryCode,
		currency,
	);

	const styles = currencyTooltipStyles({
		isMobile,
	});

	if (!showTooltip) return null;

	return (
		<div className={styles}>
			<Tooltip
				text={strings.CURRENCY_TOOLTIP}
				isMobile={isMobile}
				autoShow
				showOnScroll
				autoHide
				onClose={setTooltipShown}
				overrideStyles={{
					tooltipPointer: mobileTooltipPointerStyles,
				}}
			/>
		</div>
	);
};
