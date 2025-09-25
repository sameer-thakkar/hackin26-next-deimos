import { memo, useMemo } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { CurrencyDecisionSource } from 'src/types/booking';

import { Box, Button, Icon, Text } from '@headout/eevee';
import CrossIcon from '@headout/onix/web/ui/cross/Cross';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';
import SlimModal from 'Components/desktop/genericSlimModal';

import { CancelIcon } from 'Assets/svg/paymentRetry';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { useKeyboardOpen } from 'Hooks/useKeyboardOpen';
import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
} from 'Utils/bookingFlowUtils';
import { getCurrencyDecisionSource } from 'Utils/breakupUtils';
import { onRetryCTAClicked } from 'Utils/paymentUtils';
import { getBreakup, hasCheckoutFlowSDKEnabledForCard } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_FLOW_STAGE,
	COOKIE,
	PAYMENT_METHOD,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { CardCurrencyChangeInfo } from '../compactBookingItineraryCard/components/CardCurrencyChangeInfo';
import PopUpSlide from '../popUpSlide';

import { useInvokeBookingRequest } from './hooks/useInvokeBookingRequest';

const wrapper = (isKeyboardOpen: boolean) =>
	css({
		position: isKeyboardOpen ? 'static' : 'fixed',
		bottom: 0,
		zIndex: 100,
		width: '100%',
		paddingTop: 'space.12',
		paddingBottom: 'space.16',
		paddingLeft: 'space.16',
		paddingRight: 'space.16',
		boxShadow: '0px -4px 12px 0px rgba(0, 0, 0, 0.08)',
		backgroundColor: 'semantic.cta.white',
	});

const swipeheetWrapper = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.24',
	paddingTop: '28px',
	paddingBottom: 'space.16',
	paddingLeft: 'space.16',
	paddingRight: 'space.16',
});

const swipeheetLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
});

const infoLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.6',
});

const ctaLayout = css({
	display: 'flex',
	flexDirection: 'row',
	gap: 'space.8',
});

const desktopWrapper = cx(
	swipeheetWrapper,
	css({
		padding: 'space.24 !important',
	}),
);

const iconContainer = css({
	position: 'relative',
});

const closeModalIcon = css({
	position: 'absolute',
	top: '7px',
	right: '0',
});

const cardCurrencyChangeInfoWrapper = (isKeyboardOpen: boolean) =>
	css({
		position: isKeyboardOpen ? 'static' : 'absolute',
		width: '100%',
		height: '100%',
		left: 0,
		right: 0,
		zIndex: 1000,
		top: '-space.32',
	});

export const CancelBookingLayer = ({
	isOpen,
	onClose,
	isDesktop,
}: {
	isOpen: boolean;
	isDesktop?: boolean;
	onClose: () => void;
}) => {
	const { id, lang, selectedDate } = useBookingState();
	useBodyScrollLock(isDesktop);

	const moveToBookingFlow = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Cancel Booking',
			'CTA Type': 'Yes, cancel',
		});
		Cookies.remove(COOKIE.RETRY_PAYMENT);
		Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_URL);
		Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE);
		return bookingFlowReplace({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SELECT,
			date: selectedDate,
		});
	};

	const Modal = useMemo(
		() => (isDesktop ? SlimModal : PopUpSlide),
		[isDesktop],
	);

	const mobileProps = {
		visible: isOpen,
		onClose,
		isSelectorModal: true,
		fullHeight: false,
		allowTouchEvents: true,
	};

	const desktopProps = {
		onClose,
		width: '28rem',
	};

	return (
		<Modal {...(isDesktop ? desktopProps : mobileProps)}>
			<div className={isDesktop ? desktopWrapper : swipeheetWrapper}>
				<div className={swipeheetLayout}>
					<div className={iconContainer}>
						<div>
							<CancelIcon />
						</div>
						<Conditional if={isDesktop}>
							<button
								onClick={onClose}
								className={closeModalIcon}
							>
								<Icon svg={CrossIcon} width={20} />
							</button>
						</Conditional>
					</div>
					<div className={infoLayout}>
						<Text textStyle='heading.medium'>
							{strings.RETRY_PAYMENT.CANCEL_HEADING}
						</Text>
						<Text
							textStyle={
								isDesktop ? 'para.medium' : 'para.regular'
							}
						>
							{strings.RETRY_PAYMENT.CANCEL_DESC}
						</Text>
					</div>
				</div>
				<div className={ctaLayout}>
					<Button
						as='button'
						size='medium'
						primaryText={strings.RETRY_PAYMENT.KEEP_CTA}
						variant='tertiary'
						btnType='black'
						onClick={onClose}
					/>
					<Button
						as='button'
						size='medium'
						primaryText={strings.RETRY_PAYMENT.CANCEL_BOOKING_CTA}
						btnType='black'
						state='default'
						onClick={moveToBookingFlow}
					/>
				</div>
			</div>
		</Modal>
	);
};

export const PaymentCTA = memo(
	({
		paymentMethod,
		setForceValidate,
		setIsCancelBookingOpen,
		isCancelBookingOpen,
		savedCardDetails,
		whatsappOptIn,
		openSwipeSheet,
	}: {
		paymentMethod: TPaymentMethod | undefined;
		setForceValidate: (arg: boolean) => void;
		setIsCancelBookingOpen: (arg: boolean) => void;
		isCancelBookingOpen: boolean;
		savedCardDetails: TSavedCardState;
		whatsappOptIn: boolean;
		openSwipeSheet: (position: string) => void;
	}) => {
		const { query } = useRouter();
		const isCheckoutFlowSDKEnabledForCard = useSelector(
			hasCheckoutFlowSDKEnabledForCard,
		);

		const isKeyboardOpen = useKeyboardOpen();
		const { lang, id, product, booking } = useBookingState();
		const isCurrencyDecisionSourceCardCountry = useSelector(
			(state: RootStateOrAny) =>
				getCurrencyDecisionSource(getBreakup(state)) ===
				CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY,
		);

		const { isCardCurrencyChargeExperimentTreatment } =
			useCardCurrencyCharge({
				hasFeeDiscountSection: false,
			});

		const flowType = getAnalyticsFlowType(product);
		const {
			validateBookingRequest,
			initiateBookingRequest,
			onStageChange,
			getBookingRequest,
			supportedPaymentMethods,
			validateRequestWithToastMessage,
		} = useInvokeBookingRequest({
			paymentMethod,
			setForceValidate,
			savedCardDetails,
			whatsappOptIn,
		});

		const onRetryPayment = () =>
			onRetryCTAClicked({
				id,
				flowType,
				paymentMethod,
				query,
				supportedPaymentMethods,
				isReserveNowPayLaterSelected:
					booking?.isReserveNowPayLaterSelected,
				setForceValidate,
				validateBookingRequest,
				initiateBookingRequest,
				isCheckoutFlowSDKEnabledForCard,
				savedCardDetails,
			});

		return (
			<>
				<div className={wrapper(isKeyboardOpen)}>
					<Conditional
						if={
							isCurrencyDecisionSourceCardCountry &&
							isCardCurrencyChargeExperimentTreatment
						}
					>
						<Box
							className={cardCurrencyChangeInfoWrapper(
								isKeyboardOpen,
							)}
						>
							<CardCurrencyChangeInfo
								openSwipeSheet={() => openSwipeSheet('bottom')}
							/>
						</Box>
					</Conditional>

					<PaymentMethodButton
						lang={lang}
						onClick={onRetryPayment}
						paypalSDKOnClick={onRetryPayment as any}
						getBookingRequest={getBookingRequest}
						onPaymentCapture={onStageChange}
						validateRequest={validateRequestWithToastMessage}
						callToAction={strings.RETRY_PAYMENT.RETRY_PAYMENT_CTA}
						isApplePaySelected={
							paymentMethod === PAYMENT_METHOD.APPLE_PAY
						}
						isPayPalSelected={
							paymentMethod === PAYMENT_METHOD.PAYPAL
						}
						isGooglePaySelected={
							paymentMethod === PAYMENT_METHOD.GOOGLE_PAY
						}
						isPayPalPayLaterSelected={
							paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER
						}
					/>
				</div>
				<CancelBookingLayer
					isOpen={isCancelBookingOpen}
					onClose={() => {
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.CHECKOUT_PAGE
									.POPUP_CTA_CLICKED,
							[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Cancel Booking',
							'CTA Type': "No, don't cancel",
						});
						setIsCancelBookingOpen(false);
					}}
				/>
			</>
		);
	},
);

PaymentCTA.displayName = 'PaymentCTA';
