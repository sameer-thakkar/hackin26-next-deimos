import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import isEqual from 'lodash.isequal';
import cookie from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Icon from '@headout/aer/src/atoms/Icon';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Banner, Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import CheckoutFootnote from 'Containers/common/checkoutFootnote';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import CustomFieldsContainer from 'Containers/desktop/customFieldsOld';

import { isAffirmPaymentSelectedAndIneligibleFn } from 'Components/common/affirmPromotionalMessages';
import BookingEditSection from 'Components/common/bookingEditSection';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { CurrencyChangeInfoIcon } from 'Components/common/currencyChangeInfo/CurrencyChangeInfoIcon';
import { FlexibleCancellationToggle } from 'Components/common/flexibleCancellation/flexibleCancellationToggle';
import GroupSelection from 'Components/common/groupSelection';
import CheckoutInformationalBanner from 'Components/common/informationalBanner';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { notify } from 'Components/common/notify';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import AdyenPaymentFields from 'Components/common/paymentFields/adyenPaymentFields';
import CheckoutPaymentFieldsWrapper from 'Components/common/paymentFields/checkoutPaymentFieldsWrapper';
import type { TOnSelectPaymentMethodProps } from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import MultiPaymentMethodSelection from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import PromoCode from 'Components/common/promoCode';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import { PaxLevelBooster } from 'Components/common/scarcityBoosters/PaxLevelBooster';
import SkeletonLoader from 'Components/common/skeletonLoader';
import Timer from 'Components/common/timer';
import { BookingItineraryCard } from 'Components/desktop/bookingItineraryCard/bookingItineraryCard';
import { getBillableCurrencyMessageAndDescription } from 'Components/desktop/bookingItineraryCard/components/billableCurrencyUtil';
import { billableCurrencyStyles } from 'Components/desktop/bookingItineraryCard/components/summary';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import ConciergeOnRequest from 'Components/desktop/conciergeOnRequest';
import SlimModal from 'Components/desktop/genericSlimModal';
import PaymentCardComponent from 'Components/desktop/paymentCardComponent';
import PersonSelection from 'Components/desktop/personSelection';
import { ReserveNowPaymentSection } from 'Components/desktop/reserveNowPayLater/reserveNowPaymentSection';

import {
	getPaxLevelTicketsRemainingBooster,
	shouldTriggerScarcityBoosterExperiment,
} from 'Hooks/useScarcityBoosters';
import {
	identifyGuestUser,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getDefaultPaxType,
	getSeatNumbers,
	hasReservedSessionExpired,
	isComboVariant,
	isExternalSeatmapProduct,
	loadRecaptchaSdk,
} from 'Utils/bookingFlowUtils';
import {
	getPrimaryUserTraitsFromBooking,
	getSelectedInventory,
	isOnRequest,
} from 'Utils/bookingUtils';
import {
	getUpdatedUserFieldCount,
	validateBookingData,
	validateUserFieldsInBookingData,
} from 'Utils/bookingValidationUtils';
import {
	getHeadoutDiscountPercentage,
	getPricePayable,
	getRetailPriceInUSD,
	hasUnitPricePerPaxChanged,
} from 'Utils/breakupUtils';
import {
	getCancellationPolicyByTourId,
	getPaxSelectionDataByTourId,
	getTicketValidityByTourId,
} from 'Utils/checkoutMetadata';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
	hasRedirectedFromPaymentFlow,
} from 'Utils/paymentUtils';
import { hasComboVariants } from 'Utils/productUtils';
import { isRecaptchaEnabledTGID } from 'Utils/recaptchaUtils';
import { getSelectPageURL, isReservationFlow } from 'Utils/reserveUtils';
import {
	scrollToFirstInputError,
	scrollToPaymentMethodsContainer,
} from 'Utils/scrollUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	TRIGGERED_BY,
} from 'Constants/analytics';
import {
	APPLE_PAY,
	AVAILABILITY_TYPE,
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	COOKIE,
	EXPRESS_CHECKOUT_OPTIONS,
	INFORMATION_BANNER_TYPE,
	LIVE_PRICING,
	PAGE_TYPE,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import Lightning from 'Static/svg/desktop/lightning.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import CustomFieldsDesktop from './CustomFields';

const LivePriceModal = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LivePriceModal' */
			'Components/common/livePriceModal'
		),
);

const ProductBookingWrapper = styled.div`
	.core-number-picker {
		.value {
			margin: 0 0.75rem;
		}
	}

	.instructions-banner {
		margin-top: 1.5rem;
		margin-bottom: -0.5rem;
	}
`;

const BookingCardCheckoutWrapper = styled.div`
	margin-left: 24px;
	width: 33.33%;
	max-width: 384px;
	margin-bottom: 64px;
`;

const ReleaseModalWrapper = styled.div`
	${getRemValuesForStyling({ padding: 24, 'margin-bottom': 24 }, true)}
`;

const ModalCTASectionWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	${getRemValuesForStyling(
		{
			'padding-left': 24,
			'padding-right': 24,
			'padding-bottom': 24,
		},
		true,
	)}
`;

const ModalCTAWrapper = styled.div`
	width: 48%;
	max-width: 168px;
	&:only-child {
		width: 100%;
		max-width: none;
	}
`;

const Button = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type 'Pick<... Remove this comment to see the full error message
		isDesktop,
	}) =>
		getRemValuesForStyling(
			{
				'padding-top': 11,
				'padding-bottom': 13,
			},
			isDesktop,
		)}
	background-color:${({
		// @ts-expect-error TS(2339): Property 'isSecondary' does not exist on type 'Pic... Remove this comment to see the full error message
		isSecondary,
	}) => (isSecondary ? colors.PURPS_LEVEL[10] : colors.PURPS)};
	color: ${({
		// @ts-expect-error TS(2339): Property 'isSecondary' does not exist on type 'Pic... Remove this comment to see the full error message
		isSecondary,
	}) => (isSecondary ? colors.PURPS : colors.WHITE)};
	border-radius: 8px;
	width: 100%;
	${({
		// @ts-expect-error TS(2339): Property 'isHalfWidth' does not exist on type 'Pic... Remove this comment to see the full error message
		isHalfWidth,
	}) => isHalfWidth && 'max-width:384px;'}
`;

const CheckoutBookButtonWrapper = styled.div`
	width: 50%;
	padding-right: 12px;
	margin-top: 20px;
`;

const tooltipContainerStyles = css({
	paddingTop: 12,
});

class CheckoutScreen extends ProductMainCheckoutBase {
	getBookingDataValidity = () => {
		const { paymentMethod, savedCardDetails } = this.state;
		const {
			booking,
			paymentCard,
			supportedPaymentMethods,
			customPaymentFieldValues,
			breakup,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;
		const finalPrice = getPricePayable(breakup);
		const { paxValidation, paxAvailability, tour } =
			this.getProcessedData();

		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			paxValidation,
			paxAvailability,
			paymentMethod,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo: this.isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
		});

		return bookingDataValidity;
	};

	validateBookingRequest = (position = 'Checkout Form') => {
		const { paymentMethod } = this.state;
		const {
			supportedPaymentMethods,
			breakup,
			setCustomFieldValidationError,
			product,
		} = this.props as any;
		const finalPrice = getPricePayable(breakup);

		const bookingDataValidity = this.getBookingDataValidity();

		this.sendBookButtonClickedEvent({
			isValid: bookingDataValidity.isValid,
			position,
		});

		const isAffirmPaymentSelectedAndIneligible =
			isAffirmPaymentSelectedAndIneligibleFn({
				paymentMethod,
				supportedPaymentMethods,
				checkoutAmount: this.getProcessedData().billablePrice,
			});

		if (
			(!paymentMethod && finalPrice > 0) ||
			isAffirmPaymentSelectedAndIneligible
		) {
			notify.show({
				text: strings.SELECT_PAYMENT_METHOD,
				type: 'error',
				timeout: 3000,
			});
			scrollToPaymentMethodsContainer({ isMobile: false });
			return;
		}

		if (!bookingDataValidity.isValid) {
			setCustomFieldValidationError({
				id: product?.id,
				customFieldValidationError: true,
			});
			notify.show({
				text: bookingDataValidity.error,
				type: 'error',
				timeout: 3000,
			});
			// wait for the card errors' calculation (depends on forceValidate)
			setTimeout(() => scrollToFirstInputError({ isMobile: false }), 100);
		}

		return bookingDataValidity;
	};

	handleBookButtonClick = (position: string, applePaySession: any = null) => {
		const { product, booking, user, setCustomFieldValidationError } = this
			.props as any;
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);

		const bookingDataValidityResponse =
			this.validateBookingRequest(position);

		if (!bookingDataValidityResponse?.isValid) return;

		if (bookingDataValidityResponse.isValid) {
			if (isLivePricingEnabled && !this.state.livePricingReady) {
				return this.performLivePriceCheck();
			}

			if (!user) {
				identifyGuestUser(booking);
			}

			return this.initiateBooking(applePaySession);
		}
	};

	onBookNowClick = (
		position = 'Checkout Form',
		applePaySession: any = null,
	) => {
		const {
			paymentMethod,
			savedCardDetails: { savedCardId },
		} = this.state;

		this.setState({ forceValidate: true }, () => {
			this.handleBookButtonClick(position, applePaySession);

			// if the payment method is card and the saved card id is not present and the checkout flow sdk is present, then tokenize the card to check for the card errors
			if (
				paymentMethod === PAYMENT_METHOD.CARD &&
				!savedCardId &&
				(window as any)?.CheckoutFlow
			) {
				(window as any).CheckoutFlow.tokenizeCard();
			}
		});
	};

	performLivePriceCheck = async () => {
		const {
			onValidateBookingLivePriceBreakup,
			booking,
			pricing,
			product,
			user,
		} = this.props;

		let applePaySession: any = null;
		if (this.state.paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			const request = this.getApplePayRequestObject();
			applePaySession = new (window as any).ApplePaySession(
				APPLE_PAY.VERSION,
				request,
			);
			this.setState({
				livePriceCheckInProgress: true,
			});
		}

		const { priceDelta } = await onValidateBookingLivePriceBreakup({
			booking,
			pricing,
			product,
		});

		if (typeof priceDelta === 'number' && priceDelta !== 0) {
			this.setState({
				showLivePricePopup: true,
				livePricingReady: true,
				livePriceCheckInProgress: false,
			});

			return LIVE_PRICING.PRICE_CHANGED;
		} else {
			// If Prices have not changed, proceed to make booking.
			this.setState({
				livePricingReady: true,
				livePriceCheckInProgress: false,
			});

			if (!user) {
				identifyGuestUser(booking);
			}

			return this.initiateBooking(applePaySession);
		}
	};

	onLivePriceModalClose = ({ noTrack }: { noTrack?: boolean } = {}) => {
		if (!noTrack)
			trackEvent({
				eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CLOSED,
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Live Pricing',
			});
		this.setState({
			livePricingReady: false,
			showLivePricePopup: false,
		});
	};

	componentDidMount() {
		super.componentDidMount();
		const {
			booking,
			pricing,
			user,
			cookies,
			fetchUserDetails,
			onFetchSeatmapBreakup,
			onFetchBreakup,
			product,
			breakup,
			isFetchingBreakup,
		} = this.props;

		const { id } = booking;
		const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;

		const isPrivateAirportTranferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

		if (!isFetchingBreakup && !breakup && !isPrivateAirportTranferFlow) {
			isSeatmap
				? onFetchSeatmapBreakup({ id, booking, pricing })
				: onFetchBreakup({ id, booking, pricing });
			this.setState({
				isBroadwaySessionExpired: hasReservedSessionExpired({
					product,
					booking,
				}),
			});
		}

		if (isPrivateAirportTranferFlow && !isFetchingBreakup) {
			onFetchBreakup({ id, booking, pricing });
		}

		if (!user) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			fetchUserDetails({ cookies });
		}

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});

		if (isRecaptchaEnabledTGID(id)) loadRecaptchaSdk();
	}

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			booking,
			breakup,
			onFetchBreakup,
			pricing,
			supportedPaymentMethods,
			paymentCard,
			customPaymentFieldValues,
			product,
			location,
			isFetchingBreakup,
			savedCards,
			user,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props as any;
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const {
			checkoutStarted,
			paymentMethod,
			isBroadwaySessionExpired,
			isTimeUpTracked,
			savedCardDetails: { savedCardId },
		} = this.state;
		const {
			selectionMap,
			groupSize,
			id,
			selectedDate,
			selectedTime,
			selectedVariantId,
		} = booking;
		const defaultPaxType = getDefaultPaxType(pricing);
		const selectedPax = selectionMap?.[defaultPaxType];
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		const { pricePayable, promoCodeDiscount, walletCreditsUsed } =
			this.getProcessedData();
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
			customPaymentFieldValues: prevCustomPaymentFieldValues,
			supportedPaymentMethods: prevSupportedPaymentMethods,
		} = prevProps;
		const { paymentMethod: prevPaymentMethod } = prevState;
		const isReservationFlowType = isReservationFlow(product);

		if (
			isReservationFlowType &&
			isBroadwaySessionExpired &&
			!isTimeUpTracked
		) {
			this.setState({ isTimeUpTracked: true });
			trackEvent({
				eventName: 'Error Viewed',
				'Error Reason': `Time's Up`,
				'Tour Group ID': id,
				'Seat Selection': `${savedSessions?.[id]?.[
					selectedVariantId
				]?.seats?.map(({ row, seatNumbers }: any) =>
					seatNumbers?.map((seatNum: any) => ` ${row}${seatNum}`),
				)}`,
				'Experience Date': selectedDate,
				'Experience Time': selectedTime,
				'Pax Count': selectedPax,
			});
		}
		// Avoid sending request to other payment methods for 0$ payments and switch to the default CTA
		if (
			paymentMethod !== PAYMENT_METHOD.CARD &&
			pricePayable === 0 &&
			(promoCodeDiscount !== 0 || walletCreditsUsed > 0)
		) {
			this.setState({
				paymentMethod: PAYMENT_METHOD.CARD,
			});
		}

		if (
			!isFetchingBreakup &&
			!breakup &&
			isBroadwaySessionExpired === undefined
		) {
			this.setState({
				isBroadwaySessionExpired: hasReservedSessionExpired({
					product,
					booking,
				}),
			});
		}

		const isSavedCardPresent =
			savedCards?.length &&
			!!supportedPaymentMethods?.some(
				(method: any) =>
					method.paymentMethod === PAYMENT_METHOD.CARD &&
					method?.metadata?.saveCardEnabled,
			) &&
			!!user;

		if (
			supportedPaymentMethods &&
			prevSupportedPaymentMethods?.length !==
				supportedPaymentMethods?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]?.paymentMethod,
			) &&
			!isSavedCardPresent
		) {
			const selectedPaymentMethod =
				supportedPaymentMethods[0]?.paymentMethod;

			this.setState(
				{
					paymentMethod: selectedPaymentMethod,
				},
				() => {
					this.sendPaymentSelectedEvent(
						selectedPaymentMethod,
						supportedPaymentMethods,
						TRIGGERED_BY.AUTOMATIC,
					);
				},
			);
		}

		this.handlePostRedirectionLoadingState(window?.location || location);

		if (breakup) {
			if (breakup !== prevProps.breakup) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});

				const headoutDiscountPercentage =
					getHeadoutDiscountPercentage(breakup);

				sendVariableToDataLayer({
					name: 'headoutDiscountPercentage',
					value: headoutDiscountPercentage,
				});
			}

			if (
				isLivePricingEnabled &&
				hasUnitPricePerPaxChanged(breakup, prevProps.breakup)
			) {
				this.setState({
					showPriceChangeStrip: true,
				});
			}

			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					const shouldTrackCheckoutStartedEvent =
						!hasRedirectedFromPaymentFlow(location);

					if (shouldTrackCheckoutStartedEvent) {
						this.sendCheckoutStartedEvent();
					}
				});
			}
		}

		if (
			savedCards !== prevProps.savedCards &&
			isSavedCardPresent &&
			!this.state.hasSentCheckoutStartedForSavedCards
		) {
			this.setState({ hasSentCheckoutStartedForSavedCards: true }, () => {
				this.sendCheckoutStartedEvent();
			});
		}

		if (
			(!isEqual(selectionMap, prevBooking?.selectionMap) &&
				Object.keys(selectionMap).length > 0) ||
			groupSize !== prevBooking?.groupSize
		) {
			onFetchBreakup({ id, booking, pricing });
		}

		const userFieldsValidity = validateUserFieldsInBookingData(
			booking,
			this.isCombo,
		);

		const { updatedUserCount } = getUpdatedUserFieldCount({
			booking,
			prevBooking,
			isCombo: this.isCombo,
		});
		const cartValue = getRetailPriceInUSD(breakup);
		if (userFieldsValidity.isValid && updatedUserCount > 0) {
			const { name, email, phone } = getPrimaryUserTraitsFromBooking({
				booking,
				isCombo: this.isCombo,
			});
			trackEvent({
				eventName: 'Checkout Customer All Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Is Primary Guest Only':
					userFieldsValidity.userFieldsSize === 1,
				'User Name': name,
				'User Email': email,
				'User Phone': phone,
			});
		}
		let didPaymentDetailsUpdate = paymentCard !== prevPaymentCard;
		let paymentDetailsValidity;

		// Skip card validation if using a saved card since those details are already validated
		if (paymentMethod === PAYMENT_METHOD.CARD && !savedCardId) {
			const cardValidity = validateCardDetailsInBookingData({
				cardDetails: paymentCard,
				isCheckoutFlowSDKEnabledForCard,
			});
			paymentDetailsValidity = cardValidity.isValid;
		} else if (paymentMethod) {
			didPaymentDetailsUpdate =
				paymentMethod !== prevPaymentMethod ||
				prevCustomPaymentFieldValues !== customPaymentFieldValues;
			const customFields = supportedPaymentMethods?.find(
				({ paymentMethod: method }: any) => method === paymentMethod,
			)?.customFields;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }: any) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity && didPaymentDetailsUpdate) {
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			this.debouncedTrackPaymentDetailsAdded({
				paymentMethod: savedCardId ? 'SAVED_CARD' : paymentMethod,
				paymentCard,
			});
		}
	}

	getChildrenProps() {
		const {
			finalProfilePersons,
			finalProfileGroups,
			selectionMap,
			groupSize,
			currency,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			pricePayable,
			profileType,
			cashbackAmount,
			cashbackAmountAsString,
			productTags,
			paxValidation,
			paxAvailability,
			tour,
			product,
			breakup,
		} = this.getProcessedData();
		const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;

		const bookingEditSectionProps = {
			title: !isSeatmap
				? slotDesc
				: `${slotDesc || ''}
			${
				slotDesc && scheduleInfo[0] !== undefined
					? scheduleInfo[0].toLowerCase() + scheduleInfo.slice(1)
					: scheduleInfo || ''
			}`.trim(),
			subTitle: !isSeatmap
				? `${ticketDesc || ''}
			${
				ticketDesc && scheduleInfo[0] !== undefined
					? scheduleInfo[0].toLowerCase() + scheduleInfo.slice(1)
					: scheduleInfo || ''
			}`.trim()
				: `Seats: ${ticketDesc}`,
		};

		const personSelectionProps = {
			finalProfilePersons,
			paxValidation,
			paxAvailability,
			selectionMap,
			currency,
			tour,
			product,
			breakup,
		};
		const groupSelectionProps = {
			finalProfileGroups,
			paxValidation,
			paxAvailability,
			groupSize,
			currency,
			tour,
			product,
			breakup,
		};

		return {
			productTags,
			pricePayable,
			cashbackAmount,
			cashbackAmountAsString,
			profileType,
			bookingEditSectionProps,
			personSelectionProps,
			groupSelectionProps,
		};
	}

	getMinNumberOfTickets() {
		const { tour } = this.getProcessedData();
		return tour?.minPax ?? 0;
	}

	getBookingStatus() {
		const { product } = this.props;

		if (
			this.isBookingOnRequest() &&
			product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return BOOKING_STATUS.ON_REQUEST;
		}

		return this.props.booking?.bookingResponse?.status;
	}

	// @ts-expect-error TS(7031): Binding element 'bookingEditSectionProps' implicitly... Remove this comment to see the full error message
	getBookingEditSection({ bookingEditSectionProps }) {
		return (
			<BookingEditSection
				{...bookingEditSectionProps}
				onEditClick={this.onEditClick}
			/>
		);
	}

	isCombo = isComboVariant(
		this.props.pricing,
		this.props.booking?.selectedVariantId,
	);

	shouldSkipPaxSelection = () => {
		const { product } = this.props;

		const isPrivateAirportTransferFlow =
			product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

		if (isPrivateAirportTransferFlow) return true;

		return false;
	};

	getPeopleSectionSection({
		// @ts-expect-error TS(7031): Binding element 'profileType' implicitly has an 'a... Remove this comment to see the full error message
		profileType,
		// @ts-expect-error TS(7031): Binding element 'personSelectionProps' implicitly ... Remove this comment to see the full error message
		personSelectionProps,
		// @ts-expect-error TS(7031): Binding element 'groupSelectionProps' implicitly h... Remove this comment to see the full error message
		groupSelectionProps,
	}) {
		if (this.isCombo) return null;
		if (this.shouldSkipPaxSelection()) return null;
		if (profileType === PROFILE_TYPE.PER_PERSON) {
			const { pricing, booking } = this.props;
			const { selectedDate } = booking ?? {};

			const showScarcityBooster = shouldTriggerScarcityBoosterExperiment({
				pricing,
				selectedDate,
				accountForIndividualPaxInventory: true,
			});
			return (
				<Container tailwind='mt-5'>
					<PersonSelection
						{...personSelectionProps}
						tourGroupId={this.props.product?.id}
						onPersonSelectionChange={this.onPersonSelectionChange}
						showScarcityBooster={showScarcityBooster}
					/>
				</Container>
			);
		}
		return (
			<GroupSelection
				{...groupSelectionProps}
				onGroupSizeChange={this.onGroupSizeChange}
			/>
		);
	}

	renderSeatsInfo = () => {
		const { booking, pricing } = this.props;
		const inventory = getSelectedInventory(pricing, booking);
		const { paxAvailability } = inventory;
		const { availability } = paxAvailability?.[0] || {};
		const remaining = paxAvailability?.reduce(
			(accSum: any, paxGroup: any) => paxGroup?.remaining + accSum,
			0,
		);

		let remainingText = null;

		if (availability !== AVAILABILITY_TYPE.LIMITED) return null;

		if (remaining > 20) {
			remainingText = strings.CVRB.SELL_OUT_SOON;
		} else if (remaining > 1) {
			remainingText = strings.formatString(
				strings.VPVI_TICKETS_LEFT,
				remaining,
			);
		} else if (remaining === 1) {
			remainingText = strings.VPVI_TICKET_LEFT;
		}
		if (
			paxAvailability?.length > 1 &&
			(paxAvailability as PaxAvailability[]).find(
				availability => availability.remaining <= 20,
			)
		)
			return;

		return (
			<Container align='center'>
				<ContainerItem
					css={{
						marginRight: '0.25rem',
					}}
				>
					<Icon src={Lightning} height={2} />
				</ContainerItem>
				<ContainerItem tailwind='ml-.5'>
					<Text
						className='block'
						color={colors.GREY_DS.G2}
						typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
					>
						{remainingText}
					</Text>
				</ContainerItem>
			</Container>
		);
	};

	renderUserCountSelection = (childrenProps: any) => {
		const {
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			booking,
			product,
			pricing,
		} = this.props;
		const { selectedTourId, selectedDate } = booking;
		const seatsInfoContent = this.renderSeatsInfo();
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		if (
			this.shouldSkipPaxSelection() ||
			isExternalSeatmapProduct(product) ||
			isReservationFlow(product) ||
			product?.flowType === BOOKING_FLOW_TYPE.SEATMAP ||
			this.isCombo
		)
			return null;

		const inventory = getSelectedInventory(pricing, booking);

		const cookies = cookie.get();
		const hsid = cookies[COOKIE.SANDBOX_ID];

		const usingScarcityBoosters =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS &&
			shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate });

		const {
			shouldShowTicketsRemainingBooster,
			hasSharedInventory,
			remaining,
		} = getPaxLevelTicketsRemainingBooster({
			inventory,
			personType: null,
		});

		return (
			<>
				<Text
					as='h2'
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
					className='block'
					data-qa-marker={
						QA_MARKERS.CHECKOUT_PAGE.PAX_SELECTION_TITLE
					}
				>
					{strings.GUESTS}
				</Text>

				<Conditional if={!usingScarcityBoosters && seatsInfoContent}>
					<Container tailwind='mt-1'>{seatsInfoContent}</Container>
				</Conditional>

				<Conditional
					if={
						usingScarcityBoosters &&
						shouldShowTicketsRemainingBooster
					}
				>
					<Container tailwind='mt-1'>
						<PaxLevelBooster
							ticketCount={remaining}
							sharedInventory={hasSharedInventory}
						/>
					</Container>
				</Conditional>

				<Conditional if={!!paxSelectionInfo}>
					<Box
						className={css({
							marginTop: 'space.24',
						})}
					>
						<Banner
							variant='default'
							icon={false}
							content={
								<ReactMarkdownRenderer
									markdown={paxSelectionInfo}
									addOnlyListStyles
									listOverideStyles={css({
										'& ul': {
											ml: 'space.16',
										},
										'& li': {
											'&:first-child': {
												marginTop: 'space.4',
											},
										},
									})}
								/>
							}
							size='large'
						/>
					</Box>
				</Conditional>
				{this.getPeopleSectionSection(childrenProps)}
			</>
		);
	};

	renderSecurePaymentInfo = () => {
		const {
			lang,
			booking,
			onMonthChange,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onCardFirst6Change,
			onCardLast4Change,
			onYearChange,
			changeEncryptedCardDetails,
			setCardValidity,
			setCheckoutPaymentFieldValidities,
			onAddressChange,
			onStageChange,
			paymentCard,
			pricing,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;
		const {
			forceValidate,
			paymentMethod: selectedPaymentMethod,
			savedCardDetails: { savedCardId },
		} = this.state;
		const { profileType } = this.getProcessedData();
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway: paymentMethodInfo?.paymentGateway,
		});

		const deSelectSavedCard = () => {
			if (selectedPaymentMethod === PAYMENT_METHOD.CARD && savedCardId) {
				this.setState({
					paymentMethod: PAYMENT_METHOD.CARD,
					savedCardDetails: {
						savedCardId: undefined,
						tokenizedCvv: undefined,
						isCvvRequired: false,
						cardScheme: undefined,
						cardBin: undefined,
					},
				});
			}
		};

		const resetCardDetails = () =>
			selectedPaymentMethod === PAYMENT_METHOD.CARD && !!savedCardId;

		const paymentGatewayType = paymentMethodInfo?.paymentGatewayType;
		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN) {
			return (
				<AdyenPaymentFields
					lang={lang}
					paymentCard={paymentCard}
					paymentGateway={paymentMethodInfo?.paymentGateway ?? ''}
					onCardHolderNameChange={onCardHolderNameChange}
					changeEncryptedCardDetails={changeEncryptedCardDetails}
					setCardValidity={setCardValidity}
					onCardFirst6Change={onCardFirst6Change}
					onCardLast4Change={onCardLast4Change}
					forceValidate={forceValidate}
					clientKey={publicKey}
					getBookingRequest={this.getBookingRequest}
					onPaymentCapture={onStageChange}
					isReserveNowPayLaterSelected={
						booking?.isReserveNowPayLaterSelected
					}
				/>
			);
		}

		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.CHECKOUT) {
			return (
				<CheckoutPaymentFieldsWrapper
					paymentCard={paymentCard}
					onCardHolderNameChange={onCardHolderNameChange}
					setCardValidity={setCardValidity}
					setCheckoutPaymentFieldValidities={
						setCheckoutPaymentFieldValidities
					}
					forceValidate={forceValidate && !resetCardDetails()}
					publicKey={publicKey}
					paymentGateway={paymentMethodInfo?.paymentGateway ?? ''}
					isReserveNowPayLaterSelected={
						booking?.isReserveNowPayLaterSelected
					}
					onFieldFocusCb={deSelectSavedCard}
					resetCardDetails={resetCardDetails()}
					disableSaveCardsCheckbox={
						!!booking?.isReserveNowPayLaterSelected
					}
					useFlow={isCheckoutFlowSDKEnabledForCard}
					checkoutStartedLoadTime={this.state.checkoutStartedLoadTime}
				/>
			);
		}

		return (
			<PaymentCardComponent
				booking={booking}
				pricing={pricing}
				profileType={profileType}
				onMonthChange={onMonthChange}
				onCVVChange={onCVVChange}
				onCardHolderNameChange={onCardHolderNameChange}
				onCardNumberChange={onCardNumberChange}
				onYearChange={onYearChange}
				onAddressChange={onAddressChange}
				paymentCard={paymentCard}
				forceValidate={forceValidate}
				supportedPaymentMethods={supportedPaymentMethods}
				paymentGateway={paymentMethodInfo?.paymentGateway ?? ''}
				paymentGatewayType={paymentGatewayType}
			/>
		);
	};

	renderUserInfoSection = (childrenProps: any) => {
		const { forceValidate } = this.state;
		const { productTags } = childrenProps;
		const { product, lang, isUserFieldsRevampExperiment } = this.props;
		const { profileType } = this.getProcessedData();
		const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;
		const isReservationFlowType = isReservationFlow(product);
		const isExternalSeatmap = isExternalSeatmapProduct(product);
		const showPaxSelectionElem =
			!isReservationFlowType &&
			!isSeatmap &&
			!isExternalSeatmap &&
			!this.isCombo &&
			!this.shouldSkipPaxSelection();

		if (!this.isCombo && isUserFieldsRevampExperiment) {
			return (
				<CustomFieldsDesktop addExtraMargin={showPaxSelectionElem} />
			);
		}

		return (
			<CustomFieldsContainer
				productTags={productTags}
				forceValidate={forceValidate}
				profileType={profileType}
				addExtraMargin={showPaxSelectionElem}
				lang={lang}
			/>
		);
	};

	renderPaymentSection = () => {
		const {
			supportedPaymentMethods,
			savedCards,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
			booking,
			onCardBinChange,
			isCardCurrencyChargeEnabled,
			isFetchingBreakup,
		} = this.props;
		const {
			forceValidate,
			paymentMethod,
			savedCardDetails: { savedCardId, tokenizedCvv },
		} = this.state;

		const {
			pricePayableAsString,
			pricePayable,
			billablePrice,
			billablePriceAsString,
			billableCurrency,
			currency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			userBillablePriceV2,
		} = this.getProcessedData();

		const {
			currencyName: billableCurrencyName,
			code: billableCurrencyCode,
		} = billableCurrency ?? {};
		const showcaseOnlyCurrency =
			billablePriceAsString === pricePayableAsString;
		const noPricePayable = formatPrice(0, currency);

		const {
			toolTipMessage: billableCurrencyToolTipMessage,
			toolTipDescription: billableCurrencyToolTipDescription,
		} = getBillableCurrencyMessageAndDescription({
			showUserBillableCurrency: currency !== userBillableCurrencyCode,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString: billablePriceAsString ?? '',
			userBillablePriceV2,
			isCardCurrencyChargeEnabled,
		});

		return (
			<>
				<Conditional if={pricePayable > 0}>
					<MultiPaymentMethodSelection
						// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'string | un... Remove this comment to see the full error message
						selectedPaymentMethod={paymentMethod}
						selectedSavedCardId={savedCardId}
						userInputCvv={tokenizedCvv}
						onChange={({
							paymentMethod,
							triggeredBy = TRIGGERED_BY.USER,
							savedCardId,
							tokenizedCvv,
							isCvvRequired,
							cardScheme,
							cardBin,
						}: TOnSelectPaymentMethodProps) => {
							// Check if payment method or saved card has changed before sending event
							const currentPaymentMethod =
								this.state.paymentMethod;
							const currentSavedCardId =
								this.state.savedCardDetails?.savedCardId;
							const hasPaymentMethodChanged =
								paymentMethod !== currentPaymentMethod;
							const hasSavedCardChanged =
								savedCardId !== currentSavedCardId;

							onCardBinChange(cardBin ?? '');

							this.setState({
								paymentMethod,
								forceValidate: false,
								savedCardDetails: {
									savedCardId,
									tokenizedCvv,
									isCvvRequired,
									cardScheme,
									cardBin,
								},
							});

							// Only send the event if there's a change in payment method or saved card
							if (
								hasPaymentMethodChanged ||
								hasSavedCardChanged
							) {
								this.sendPaymentSelectedEvent(
									paymentMethod,
									supportedPaymentMethods,
									triggeredBy,
									savedCardId ? 'SAVED_CARD' : paymentMethod,
								);
							}
						}}
						supportedPaymentMethods={supportedPaymentMethods}
						setFieldValue={onSettingCustomPaymentFieldValue}
						customFieldValues={customPaymentFieldValues}
						forceValidate={forceValidate}
						trackPaymentDetailsAdded={
							this.debouncedTrackPaymentDetailsAdded
						}
						renderCardDetails={this.renderSecurePaymentInfo}
						renderAffirmPromotionalMessage={
							this.renderAffirmPromotionalMessage
						}
						checkoutAmount={billablePrice}
						isReserveNowPayLaterSelected={
							booking?.isReserveNowPayLaterSelected
						}
						savedCards={savedCards}
					/>
				</Conditional>

				<Container tailwind='mt-4'>
					<Text
						typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
						className='block'
						color={colors.GREY['44']}
						data-qa-marker='rnpl-checkout-payable-today-bottom'
					>
						{booking?.isReserveNowPayLaterSelected
							? strings.RESERVE_NOW_PAY_LATER.PAYABLE_TODAY
							: strings.CP_TOTAL_PAYABLE}
						:
					</Text>

					<Text
						typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
						className='block'
						color={colors.GREY['44']}
						data-qa-marker='rnpl-checkout-payable-today-price-bottom'
					>
						&nbsp;
						{booking?.isReserveNowPayLaterSelected
							? noPricePayable
							: pricePayableAsString}
					</Text>
				</Container>
				<Conditional
					if={
						!showcaseOnlyCurrency &&
						!booking?.isReserveNowPayLaterSelected &&
						billableCurrency
					}
				>
					<Container tailwind='items-center'>
						<ContainerItem className={tooltipContainerStyles}>
							{isFetchingBreakup &&
							isCardCurrencyChargeEnabled ? (
								<SkeletonLoader
									width='6.625rem'
									height='1rem'
									borderRadius='4px'
								/>
							) : (
								<BreakupItemTooltip
									tooltipHTML={
										<LP className='block'>
											{billableCurrency
												? billableCurrencyToolTipDescription
												: null}
										</LP>
									}
									tooltipType='billable currency'
								>
									<ContainerItem>
										<div className={billableCurrencyStyles}>
											<div>
												{billableCurrency
													? billableCurrencyToolTipMessage
													: null}
											</div>
											<div>
												<CurrencyChangeInfoIcon />
											</div>
										</div>
									</ContainerItem>
								</BreakupItemTooltip>
							)}
						</ContainerItem>
					</Container>
				</Conditional>
			</>
		);
	};

	renderPromoCodeSection = () => {
		const {
			booking,
			breakup,
			product,
			pricing,
			onPromoCodeInputChange,
			user,
			onSetPromoCode,
		} = this.props;

		return (
			<PromoCode
				breakup={breakup}
				booking={booking}
				product={product}
				pricing={pricing}
				onPromoCodeApply={this.handlePromoCodeApply}
				onSetPromoCode={onSetPromoCode}
				onPromoCodeInputChange={onPromoCodeInputChange}
				user={user}
			/>
		);
	};

	renderFootnote = () => {
		const { host, productTags } = this.props;
		return (
			<CheckoutFootnote
				onCheckboxToggle={this.onCheckboxToggle}
				host={host}
				productTags={productTags}
				checkboxState={!this.state.userSubscribed}
				bookButtonText={strings.CPCB_CONFIRM_N_PAY}
			/>
		);
	};

	renderBookButton = () => {
		const { lang, booking } = this.props;
		const { selectionMap, profileType, groupSize, currency } =
			this.getProcessedData();

		const noPricePayable = formatPrice(0, currency);

		let deactivated = false;
		let maxPaxException = null;
		if (!this.isCombo) {
			const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
				(people, total) => (total as any) + (people as any),
				0,
			);
			if (
				profileType === PROFILE_TYPE.PER_PERSON &&
				(selectedPaxCount as any) < this.getMinNumberOfTickets()
			) {
				maxPaxException = strings.formatString(
					strings.MIN_PAX_ERROR,
					this.getMinNumberOfTickets(),
				);
			} else if (profileType === PROFILE_TYPE.PER_GROUP)
				deactivated = groupSize <= 0;
		}

		return (
			<Container tailwind='w-full mb-10'>
				<CheckoutBookButtonWrapper>
					<CheckoutBookButton
						lang={lang}
						onBookNowClick={() => this.onBookNowClick()}
						bookButtonText={
							booking?.isReserveNowPayLaterSelected
								? strings.formatString(
										strings.RESERVE_NOW_PAY_LATER
											.BOOK_NOW_AT,
										noPricePayable,
								  )
								: strings.CPCB_CONFIRM_N_PAY
						}
						showLock
						deactivated={deactivated}
						validateBookingRequest={() => {
							this.setState({ forceValidate: true });
							return this.validateBookingRequest();
						}}
						getBookingRequest={this.getBookingRequest}
						paypalOnClick={this.handleBookButtonClick as any}
						onPaymentCapture={this.props.onStageChange}
						paymentMethod={
							this.state.paymentMethod
								? this.state.paymentMethod
								: undefined
						}
						maxPaxException={maxPaxException}
						position='Checkout Form'
					/>
				</CheckoutBookButtonWrapper>
			</Container>
		);
	};
	getNormalCheckoutSection = (childrenProps: any) => {
		const { pricePayable } = this.getProcessedData();

		return (
			<>
				{this.renderUserCountSelection(childrenProps)}
				{this.renderUserInfoSection(childrenProps)}
				{this.renderPromoCodeSection()}
				<FlexibleCancellationToggle />
				<Conditional if={pricePayable > 0}>
					<ReserveNowPaymentSection
						isReserveNowPayLaterSelected={
							this.props.booking?.isReserveNowPayLaterSelected
						}
						isReserveNowPayLaterDisabled={
							this.state.isReserveNowPayLaterDisabled
						}
					/>
				</Conditional>
				{this.renderPaymentSection()}
				{/* @ts-expect-error TS(2554): Expected 0 arguments, but got 1. */}
				{this.renderFootnote(childrenProps)}
				{this.renderBookButton()}
			</>
		);
	};

	getConciergeOnRequestSection = (childrenProps: any) => (
		<div className='product-page-center'>
			{this.getPeopleSectionSection(childrenProps)}
			<ConciergeOnRequest />
		</div>
	);

	getCheckoutSection = (childrenProps: any) => {
		const { product } = this.props;

		if (
			this.isBookingOnRequest() &&
			product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return this.getConciergeOnRequestSection(childrenProps);
		}
		return this.getNormalCheckoutSection(childrenProps);
	};

	isBookingOnRequest = () => {
		const { pricing, booking, cookies } = this.props;
		return isOnRequest(pricing, booking, cookies);
	};

	render() {
		const {
			product,
			booking,
			productTags,
			router,
			onDateChange,
			onTimeChange,
			onPeopleChange,
			onTourChange,
			onVariantChange,
			checkoutMetadata,
			setPaymentError,
			location,
			supportedPaymentMethods,
		} = this.props as any;
		const { id } = product;
		const { selectedTourId, selectedVariantId } = booking;
		const {
			paymentMethod,
			isBroadwaySessionExpired,
			showLivePricePopup,
			showLoader,
			livePriceCheckInProgress,
		} = this.state;

		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const ticketValidity = getTicketValidityByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const childrenProps = this.getChildrenProps();
		const bookButtonText = strings.CPCB_CONFIRM_N_PAY;
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		const isExternalSeatmap = isExternalSeatmapProduct(product);
		const dismissTimeoutModal = () => {
			remove(RESERVATION_SESSION_STORAGE_KEY);
			onDateChange(null);
			onTimeChange({ id, time: null, defaultSelection: true }, true);
			onPeopleChange({
				selectionMap: null,
				groupSize: null,
				defaultSelection: true,
			});
			onTourChange({
				id,
				tourId: null,
				defaultSelection: true,
			});
			onVariantChange({
				id,
				variantId: null,
				defaultSelection: true,
			});
			router.push(
				isExternalSeatmap
					? `/book/${id}/${BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT}`
					: getSelectPageURL(id),
			);
		};
		const isReservationFlowType = isReservationFlow(product);
		const shouldRenderPaypalViaSDK = supportedPaymentMethods?.filter(
			({ paymentMethod }: any) =>
				paymentMethod === PAYMENT_METHOD.PAYPAL ||
				paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER,
		)?.[0]?.metadata;

		if (showLoader) {
			return <BrandLoader isLoading />;
		}

		return (
			<>
				<BookingFlowHeader />

				<Conditional
					if={
						(isReservationFlowType || isExternalSeatmap) &&
						!!savedSessions &&
						!isBroadwaySessionExpired
					}
				>
					<Timer
						expiryTime={
							new Date(
								savedSessions?.[id]?.[
									selectedVariantId
								]?.reserveSessionExpiry,
							)
						}
						text={strings.BROADWAY_SELECT.COUNTDOWN_TIMER_TEXT}
						onTimeOver={() => {
							this.setState({
								isBroadwaySessionExpired: true,
							});
						}}
						isDesktop
					></Timer>
				</Conditional>

				<Conditional
					if={
						(isReservationFlowType || isExternalSeatmap) &&
						(!savedSessions?.[id]?.[selectedVariantId] ||
							isBroadwaySessionExpired)
					}
				>
					<SlimModal onClose={dismissTimeoutModal}>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<ReleaseModalWrapper isDesktop>
							<h3 className='modal-content-heading'>
								{strings.BROADWAY_SELECT.TIMEOUT_HEADING}
							</h3>
							<p className='modal-content-text'>
								{strings.BROADWAY_SELECT.TIMEOUT_TEXT}
							</p>
						</ReleaseModalWrapper>
						<ModalCTASectionWrapper>
							<ModalCTAWrapper>
								{/* @ts-expect-error TS(2769): No overload matches this call. */}
								<Button onClick={dismissTimeoutModal} isDesktop>
									{strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT}
								</Button>
							</ModalCTAWrapper>
						</ModalCTASectionWrapper>
					</SlimModal>
				</Conditional>

				<Conditional
					if={
						paymentMethod !== PAYMENT_METHOD.APPLE_PAY ||
						livePriceCheckInProgress
					}
				>
					<PaymentFailureModal
						booking={booking}
						setPaymentError={setPaymentError}
						bookingStatus={this.getBookingStatus()}
						location={location}
						paymentMethod={paymentMethod}
					/>
				</Conditional>
				<ProductBookingWrapper className='product-booking-wrapper'>
					<Container
						justify='between'
						maxWidth={1248}
						minWidth={1048}
						tailwind='w-full ml-auto mr-auto'
						style={{ marginTop: 40 }}
					>
						<ContainerItem width='2/3'>
							<Container direction='col' tailwind='w-full'>
								<CheckoutInformationalBanner
									// @ts-expect-error TS(2322): Type '{ cancellationPolicy: any; type: string; tic... Remove this comment to see the full error message
									cancellationPolicy={cancellationPolicy}
									type={
										INFORMATION_BANNER_TYPE.CANCELLATION_INFO
									}
									ticketValidity={ticketValidity}
									booking={booking}
								/>
								{this.getCheckoutSection(childrenProps)}
							</Container>
						</ContainerItem>

						<BookingCardCheckoutWrapper>
							<BookingItineraryCard
								id={id}
								productTags={productTags}
								onBookNowClick={() =>
									this.onBookNowClick('Itinerary Card')
								}
								bookingStatus={this.getBookingStatus()}
								bookButtonText={bookButtonText}
								paymentMethod={
									paymentMethod ? paymentMethod : undefined
								}
								minNumberofPax={this.getMinNumberOfTickets()}
								seatNumbers={getSeatNumbers(
									savedSessions,
									id,
									selectedVariantId,
								)}
								validateBookingRequest={() => {
									this.setState({ forceValidate: true });
									return this.validateBookingRequest();
								}}
								getBookingRequest={this.getBookingRequest}
								paypalOnClick={
									this.handleBookButtonClick as any
								}
								onPaymentCapture={this.props.onStageChange}
								isReserveNowPayLaterSelected={
									booking?.isReserveNowPayLaterSelected
								}
							/>
						</BookingCardCheckoutWrapper>
					</Container>
					<Conditional if={showLivePricePopup}>
						<LivePriceModal
							id={id}
							onCheckout={() => {
								if (
									(paymentMethod === PAYMENT_METHOD.PAYPAL ||
										paymentMethod ===
											PAYMENT_METHOD.PAYPAL_PAY_LATER) &&
									shouldRenderPaypalViaSDK
								) {
									this.onLivePriceModalClose();
								} else {
									this.onBookNowClick();
								}
							}}
							onClose={this.onLivePriceModalClose}
							isDesktop
						/>
					</Conditional>
				</ProductBookingWrapper>
			</>
		);
	}
}

// @ts-expect-error TS(2345): Argument of type 'typeof CheckoutScreen' is not as... Remove this comment to see the full error message
export default withCookies(withRouter(CheckoutScreen));
