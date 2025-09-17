import { useCallback } from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { css } from '@headout/pixie/css';

import { CurrencyChangeInfoIcon } from 'Components/common/currencyChangeInfo/CurrencyChangeInfoIcon';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';

import { strings } from 'Constants/strings';

import { getBillableCurrencyMessageAndDescription } from '../bookingItineraryCard/components/billableCurrencyUtil';
import { billableCurrencyStyles } from '../bookingItineraryCard/components/summary';
import { useBookingState } from '../bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from '../bookingItineraryCard/hooks/useBreakupContext';
import { useCardCurrencyCharge } from '../bookingItineraryCard/hooks/useCardCurrencyCharge';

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
		userBillablePriceV2,
		isDiscountedTour,
	} = useBreakupContext();
	const { booking } = useBookingState();
	const { pricePayableToday } = useRnpl();
	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};
	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		hasFeeDiscountSection: isDiscountedTour,
	});

	const getMessageWithTooltip = useCallback(
		(message: string | null, desc: string | null) => (
			<PriceBreakupItemTooltip
				tooltipHTML={<LP className='block'>{desc}</LP>}
				tooltipType='billable currency'
				trackMultiple
			>
				<div className={billableCurrencyStyles}>
					<div>{message}</div>
					<div>
						<CurrencyChangeInfoIcon />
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
			userBillablePriceV2,
			isCardCurrencyChargeEnabled:
				isCardCurrencyChargeExperimentTreatment,
		});

	return (
		<div className={layout}>
			<Text textStyle='heading.regular' color='#545454'>
				{`${
					booking?.isReserveNowPayLaterSelected
						? strings.RESERVE_NOW_PAY_LATER.PAYABLE_TODAY
						: strings.CP_TOTAL_PAYABLE
				}: ${
					booking?.isReserveNowPayLaterSelected
						? pricePayableToday
						: priceAsString
				}`}
			</Text>

			<Conditional
				if={
					(billableCurrencyCode !== currencyCode ||
						showUserBillableCurrency) &&
					!booking?.isReserveNowPayLaterSelected
				}
			>
				{getMessageWithTooltip(toolTipMessage, toolTipDescription)}
			</Conditional>
		</div>
	);
};
