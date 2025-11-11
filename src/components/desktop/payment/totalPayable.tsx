import { useCallback } from 'react';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { css } from '@headout/pixie/css';

import { CurrencyChangeInfoIcon } from 'Components/common/currencyChangeInfo/CurrencyChangeInfoIcon';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { getBillableCurrencyMessageAndDescription } from 'Components/desktop/bookingItineraryCard/components/billableCurrencyUtil';
import { billableCurrencyStyles } from 'Components/desktop/bookingItineraryCard/components/summary';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useItineraryInfo } from 'Hooks/useItineararyInfo';

import { strings } from 'Constants/strings';

const layout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.16',
	paddingBottom: 'space.32',
	borderBottom: '1px solid #EBEBEB',
});

export const TotalPayable = ({
	isPaymentPage,
	id,
}: {
	isPaymentPage?: boolean;
	id: string;
}) => {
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
	const { booking } = useBookingState({ id });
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

	const { pricePayableAsString: pricePayableAsStringFromItinerary } =
		useItineraryInfo({ id: id ?? '' });

	const pricePayableAsString = isPaymentPage
		? pricePayableAsStringFromItinerary
		: priceAsString;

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
						: pricePayableAsString
				}`}
			</Text>

			<Conditional
				if={
					(billableCurrencyCode !== currencyCode ||
						showUserBillableCurrency) &&
					!booking?.isReserveNowPayLaterSelected &&
					!isPaymentPage
				}
			>
				{getMessageWithTooltip(toolTipMessage, toolTipDescription)}
			</Conditional>
		</div>
	);
};
