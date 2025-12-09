import { useSelector } from 'react-redux';
import Image from 'next/image';

import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { formatPrice } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import SuccessIcon from 'Static/svg/desktop/verificationBranding/success.svg';

import {
	currencyTextStyles,
	paymentSuccessfulTextCurrencyContainerStyles,
	paymentSuccessfulTextStyles,
	successIconContainerStyles,
	successIconScaleUpOnDesktopStyles,
} from './style';

export const PaymentConfirmationCard = ({
	animationClassName,
}: {
	animationClassName: string;
}) => {
	const isMobile = !PlatformUtils.isDesktop();
	const { booking } = useBookingState();
	const currencyMap = useSelector(state => getCurrenciesMap(state));

	// Extract price and currency from itinerary details
	const itineraryDetails = booking?.itineraryDetails;
	const pricePayableClientCurrencyAmount =
		itineraryDetails?.pricePayableClientCurrencyAmount;
	const pricePayableClientCurrencyCode =
		itineraryDetails?.pricePayableClientCurrencyCode;

	// Get currency object from currency code
	const currency = pricePayableClientCurrencyCode
		? currencyMap?.[pricePayableClientCurrencyCode]
		: null;

	// Format the price using the same utility as confirmation flow
	const hasPrice =
		pricePayableClientCurrencyAmount !== undefined &&
		pricePayableClientCurrencyAmount !== null;
	const pricePayableAsString =
		hasPrice && currency
			? formatPrice(pricePayableClientCurrencyAmount, currency)
			: '';

	return (
		<Box
			as='div'
			className={cx(successIconContainerStyles, animationClassName)}
		>
			<Image
				src={SuccessIcon}
				alt='success Icon'
				objectFit='contain'
				width={isMobile ? 189 : 184}
				height={isMobile ? 205 : 200}
				className={successIconScaleUpOnDesktopStyles}
			/>
			<Box
				as='p'
				className={paymentSuccessfulTextCurrencyContainerStyles}
			>
				<Text as='p' className={paymentSuccessfulTextStyles}>
					{strings.CONFIRMATION_PAGE_ANIMATION.PAYMENT_SUCCESSFUL}
				</Text>
				{pricePayableAsString && (
					<Text as='p' className={currencyTextStyles}>
						{pricePayableAsString}
					</Text>
				)}
			</Box>
		</Box>
	);
};
