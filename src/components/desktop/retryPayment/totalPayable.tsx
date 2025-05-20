import { useCallback } from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { InfoSmall } from 'Assets/svg/checkout/Info';

import { strings } from 'Constants/strings';

import { billableCurrencyStyles } from '../bookingItineraryCard/components/summary';
import { useBreakupContext } from '../bookingItineraryCard/hooks/useBreakupContext';

const layout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.16',
	paddingBottom: 'space.32',
	borderBottom: '1px solid #EBEBEB',
});

export const TotalPayable = () => {
	const { priceAsString, billableCurrency, currency, billablePriceAsString } =
		useBreakupContext();
	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};

	const getMessageWithTooltip = useCallback(
		(message: string | null, desc: string) => (
			<PriceBreakupItemTooltip
				tooltipHTML={<LP className='block'>{desc}</LP>}
				tooltipType='billable currency'
				trackMultiple
			>
				<div className={billableCurrencyStyles}>
					<div>{message}</div>
					<div>
						<InfoSmall />
					</div>
				</div>
			</PriceBreakupItemTooltip>
		),
		[],
	);

	return (
		<div className={layout}>
			<Text textStyle='Semantics/Heading/Regular' color='#545454'>
				{`${strings.CP_TOTAL_PAYABLE}: ${priceAsString}`}
			</Text>
			{billableCurrencyCode !== currencyCode &&
				getMessageWithTooltip(
					strings.formatString(
						strings.CP_BILLABLE.CURRENCY,
						billableCurrencyCode,
					),
					strings.formatString(
						strings.CP_BILLABLE.DESCRIPTION,
						<b>{`${billableCurrencyName} (${billableCurrencyCode})`}</b>,
						<b>{billablePriceAsString}</b>,
					),
				)}
		</div>
	);
};
