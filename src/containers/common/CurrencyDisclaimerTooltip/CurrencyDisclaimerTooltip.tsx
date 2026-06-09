import dynamic from 'next/dynamic';
import { getCurrentCity as getZCurrentCity } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useCurrencyDisclaimerTooltip } from 'Hooks/useCurrencyDisclaimerTooltip';
import { getCurrentCurrency } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	const intl = useIntlAdapter();
	const currencyCode = useAppSelector(getCurrentCurrency);
	const currentCity = useZStore(getZCurrentCity);
	const currentCountryCode = currentCity?.country?.code;
	const currency =
		currencyCode || currentCity?.country?.currency?.code || 'USD';

	const { showTooltip, setTooltipShown } = useCurrencyDisclaimerTooltip(
		currentCountryCode || '',
		currency,
	);

	const styles = currencyTooltipStyles({
		isMobile,
	});

	if (!showTooltip) return null;

	return (
		<div className={styles}>
			<Tooltip
				text={intl.t('CURRENCY_TOOLTIP')}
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
