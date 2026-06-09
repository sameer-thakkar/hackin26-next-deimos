import { CurrencyDecisionSource } from 'src/types/booking';

import { Box, Icon, Text } from '@headout/eevee';
import DollarIcon from '@headout/onix/web/ui/fill/DollarFilled';
import SvgInfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCurrencyDecisionSource } from 'Utils/breakupUtils';
import { getBreakup } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SlideInContainer } from '../SlideInContainer';

import {
	container,
	containerHidden,
	iconStyles,
	infoIconContainerStyles,
	infoIconStyles,
} from './styles';

type CardCurrencyChangeInfoProps = {
	openSwipeSheet: () => void;
};

export const CardCurrencyChangeInfo = ({
	openSwipeSheet,
}: CardCurrencyChangeInfoProps) => {
	const intl = useIntlAdapter();
	const { currency, currencyDecisionSource, clientCurrency } = useAppSelector(
		state => ({
			currency: getBreakup(state)?.userBillablePriceV2?.currency,
			currencyDecisionSource: getCurrencyDecisionSource(
				getBreakup(state),
			),
			clientCurrency: getBreakup(state)?.priceBreakup?.currency?.code,
		}),
	);

	const { userBillablePriceAsString } = useBreakupContext();

	const isClientCurrencySameAsBookingCurrency = clientCurrency === currency;
	const isCurrencyDecisionSourceUserPaymentCardCountry =
		currencyDecisionSource ===
		CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY;

	const shouldShow =
		isCurrencyDecisionSourceUserPaymentCardCountry &&
		!isClientCurrencySameAsBookingCurrency;

	return (
		<SlideInContainer
			shouldShow={shouldShow}
			containerClassName={container}
			containerHiddenClassName={containerHidden}
		>
			<Text
				textStyle='ui.label.small'
				color='semantic.text.positive'
				className={css({
					display: 'flex',
					alignItems: 'center',
				})}
				onClick={openSwipeSheet}
			>
				{intl.formatMessage(
					'CP_BILLABLE.YOU_PAY',
					userBillablePriceAsString,
				)}
				<Icon svg={SvgInfoCircle} className={infoIconStyles} />
			</Text>
			<Box className={infoIconContainerStyles}>
				<Icon
					svg={DollarIcon}
					width='4.5rem'
					height='4.5rem'
					className={iconStyles}
				/>
			</Box>
		</SlideInContainer>
	);
};
