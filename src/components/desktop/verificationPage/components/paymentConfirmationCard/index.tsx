import Image from 'next/image';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { useAppSelector } from 'Hooks/useAppSelector';
import { formatPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { COOKIE } from 'Constants/constants';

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
	const intl = useIntlAdapter();
	const isMobile = !PlatformUtils.isDesktop();
	const { booking } = useBookingState();
	const currencyMap = useAppSelector(state => getCurrenciesMap(state));
	const router = useRouter();
	const { piid } = router.query;

	// Extract price and currency from itinerary details
	const itineraryDetails = booking?.itineraryDetails;
	const pricePayableClientCurrencyAmount =
		itineraryDetails?.pricePayableClientCurrencyAmount;
	const pricePayableClientCurrencyCode =
		itineraryDetails?.pricePayableClientCurrencyCode;
	const paymentMethodFromItinerary = itineraryDetails?.paymentMethod;
	const bnpl = itineraryDetails?.bnpl;

	// Get currency object from currency code
	const currency = pricePayableClientCurrencyCode
		? currencyMap?.[pricePayableClientCurrencyCode]
		: null;

	// Check if it's a zero dollar booking or BNPL booking
	const isZeroDollarBooking =
		typeof piid === 'string' &&
		Cookies.get(COOKIE.ZERO_DOLLAR_BOOKING) === piid &&
		!paymentMethodFromItinerary;
	const isBnplBooking = bnpl !== null && bnpl !== undefined;

	// Format the price using the same utility as confirmation flow
	// Show 0 with currency for zero dollar bookings or BNPL bookings
	const shouldShowZeroPrice = isZeroDollarBooking || isBnplBooking;
	const hasPrice =
		pricePayableClientCurrencyAmount !== undefined &&
		pricePayableClientCurrencyAmount !== null;
	const pricePayableAsString =
		hasPrice && currency
			? formatPrice(
					shouldShowZeroPrice ? 0 : pricePayableClientCurrencyAmount,
					currency,
			  )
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
					{intl.t('CONFIRMATION_PAGE_ANIMATION.PAYMENT_SUCCESSFUL')}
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
