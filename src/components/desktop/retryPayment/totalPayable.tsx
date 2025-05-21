import { useCallback } from 'react';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { InfoSmall } from 'Assets/svg/checkout/Info';

import { strings } from 'Constants/strings';

import { getBillableCurrencyMessageAndDescription } from '../bookingItineraryCard/components/billableCurrencyUtil';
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
	const {
		priceAsString,
		billableCurrency,
		currency,
		billablePriceAsString,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
	} = useBreakupContext();
	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};
	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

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

	const { toolTipMessage, toolTipDescription } =
		getBillableCurrencyMessageAndDescription({
			showUserBillableCurrency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString,
		});

	return (
		<div className={layout}>
			<Text textStyle='Semantics/Heading/Regular' color='#545454'>
				{`${strings.CP_TOTAL_PAYABLE}: ${priceAsString}`}
			</Text>

			{(billableCurrencyCode !== currencyCode ||
				showUserBillableCurrency) &&
				getMessageWithTooltip(toolTipMessage, toolTipDescription)}
		</div>
	);
};
