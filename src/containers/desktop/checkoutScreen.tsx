import React from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import isEqual from 'lodash.isequal';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'ouib... Remove this comment to see the full error message
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';

import {
	Container,
	ContainerItem,
	getFontDetailsByLabel,
	Icon,
	TextBlock as Text,
	// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
} from '@headout/aer';

import withCookies from 'HOC/withCookies';

import CheckoutFootnote from 'Containers/common/checkoutFootnote';
import BookingCardCheckout from 'Containers/desktop/bookingCardCheckout';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import CustomFieldsContainer from 'Containers/desktop/customFields';

import AdyenPaymentFields from 'Components/common/adyenPaymentFields';
import BookingEditSection from 'Components/common/bookingEditSection';
import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import GroupSelection from 'Components/common/groupSelection';
import CheckoutInformationalBanner from 'Components/common/informationalBanner';
import LP from 'Components/common/localizedTags/localizedParagraph';
import MultiPaymentMethodSelection from 'Components/common/multiPaymentMethodSelection';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import PromoCode from 'Components/common/promoCode';
import Timer from 'Components/common/timer';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import ConciergeOnRequest from 'Components/desktop/conciergeOnRequest';
import SlimModal from 'Components/desktop/genericSlimModal';
import ImageModal from 'Components/desktop/imageModal';
import PaymentCardComponent from 'Components/desktop/paymentCardComponent';
import PersonSelection from 'Components/desktop/personSelection';

import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';

import {
	identifyGuestUser,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	isComboVariant,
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
	getBreakupObject,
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
import { getSeatNumbers } from 'Utils/checkoutUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
} from 'Utils/paymentUtils';
import { hasComboVariants } from 'Utils/productUtils';
import {
	getSelectPageURL,
	isReservationFlow,
	isReservedSessionExpired,
} from 'Utils/reserveUtils';
import { read, remove } from 'Utils/sessionStoreUtil';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	EXPRESS_CHECKOUT_OPTIONS,
	INFORMATION_BANNER_TYPE,
	NORMAL_BOOKING_FLOW,
	PAGE_TYPE,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import Lightning from 'Static/svg/desktop/lightning.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LivePriceModal = dynamic(
	() => import('Components/common/livePriceModal'),
);

const ProductBookingWrapper = styled.div`
	.core-number-picker {
		.value {
			margin: 0 1.2rem;
		}
	}

	.instructions-banner {
		margin-top: 2.4rem;
		margin-bottom: -0.8rem;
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
`;

class CheckoutScreen extends ProductMainCheckoutBase {
	onBookNowClick = () => {
		const { forceValidate, paymentMethod, livePricingReady } = this.state;
		if (!forceValidate) {
			this.setState({ forceValidate: true });
		}
		const {
			booking,
			paymentCard,
			onStageChange,
			user,
			supportedPaymentMethods,
			customPaymentFieldValues,
			// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
			flowType,
			product,
		} = this.props;
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const {
			billableCurrency,
			paxValidation,
			paxAvailability,
			tour,
			billablePrice,
		} = this.getProcessedData();
		const { code } = billableCurrency;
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
		});
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;
		this.sendBookButtonClickedEvent({
			isValid: bookingDataValidity.isValid,
		});
		if (!paymentMethod && finalPrice > 0) {
			notify.show(strings.SELECT_PAYMENT_METHOD, 'error', 3000);
			return;
		}
		if (bookingDataValidity.isValid) {
			if (isLivePricingEnabled && !livePricingReady) {
				return this.performLivePriceCheck();
			}

			if (!user) {
				identifyGuestUser(booking);
			}
			const makeBooking = isSeatmap
				? this.makeSeatmapBooking
				: this.makeBooking;
			if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
				this.makeApplePayBooking({
					totalAmount: finalPrice,
					currencyCode: code,
					callback: (
						onSuccess: any,
						onFailure: any,
						applePayInfo: any,
					) =>
						makeBooking(
							() => {
								onSuccess();
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								onStageChange();
							},
							onFailure,
							applePayInfo,
						),
				});
			} else if (paymentMethod === PAYMENT_METHOD.GOOGLE_PAY) {
				this.makeGooglePayBooking({
					totalAmount: billablePrice,
					currencyCode: code,
					callback: (onSuccess: any, onFailure: any, gPayInfo: any) =>
						makeBooking(
							() => {
								onSuccess();
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								onStageChange();
							},
							onFailure,
							gPayInfo,
						),
				});
			} else {
				// @ts-expect-error TS(2554): Expected 3 arguments, but got 1.
				makeBooking(onStageChange);
			}
		} else {
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	performLivePriceCheck = () => {
		const { onValidateBookingLivePriceBreakup, booking, pricing, product } =
			this.props;

		onValidateBookingLivePriceBreakup({
			booking,
			pricing,
			product,
		}).then(({ priceDelta }) => {
			if (typeof priceDelta === 'number' && priceDelta !== 0) {
				this.setState({
					showLivePricePopup: true,
					livePricingReady: true,
				});
			} else {
				// If Prices have not changed, proceed to make booking.
				this.setState(
					{
						livePricingReady: true,
					},
					this.onBookNowClick,
				);
			}
		});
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
			// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
			flowType,
		} = this.props;
		const { id, breakup, fetchingBreakup } = booking;
		this.setState({ isExitIntentPopupOpen: false });
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (!fetchingBreakup && !breakup) {
			isSeatmap
				? // @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				  onFetchSeatmapBreakup({ id, booking, pricing })
				: // @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				  onFetchBreakup({ id, booking, pricing });
			this.setState({
				isBroadwaySessionExpired: isReservedSessionExpired({
					product,
					booking,
				}),
			});
		}
		if (!user) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			fetchUserDetails({ cookies });
		}
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});
	}

	componentDidUpdate(prevProps: any, prevState: any) {
		const {
			booking,
			onFetchBreakup,
			pricing,
			supportedPaymentMethods,
			paymentCard,
			customPaymentFieldValues,
			product,
			location,
		} = this.props;
		const { livePricingSupported } = product;
		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);
		const { checkoutStarted, paymentMethod } = this.state;
		const { selectionMap, groupSize, id } = booking;
		const { pricePayable, promoCodeDiscount, walletCreditsUsed } =
			this.getProcessedData();
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
			customPaymentFieldValues: prevCustomPaymentFieldValues,
			supportedPaymentMethods: prevSupportedPaymentMethods,
		} = prevProps;
		const { paymentMethod: prevPaymentMethod } = prevState;
		const breakup = getBreakupObject(booking);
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
			supportedPaymentMethods &&
			prevSupportedPaymentMethods?.length !==
				supportedPaymentMethods?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]?.paymentMethod,
			)
		) {
			this.setState({
				paymentMethod: supportedPaymentMethods[0]?.paymentMethod,
			});
		}

		this.handle3DSLoadingState(window?.location || location);

		if (breakup) {
			if (breakup !== getBreakupObject(prevBooking)) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});

				const headoutDiscountPercentage =
					getHeadoutDiscountPercentage(booking);

				sendVariableToDataLayer({
					name: 'headoutDiscountPercentage',
					value: headoutDiscountPercentage,
				});
			}

			if (
				isLivePricingEnabled &&
				hasUnitPricePerPaxChanged(
					breakup,
					getBreakupObject(prevBooking),
				)
			) {
				this.setState({
					showPriceChangeStrip: true,
				});
			}

			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					this.sendCheckoutStartedEvent();
				});
			}
		}
		if (
			(!isEqual(selectionMap, prevBooking?.selectionMap) &&
				Object.keys(selectionMap).length > 0) ||
			groupSize !== prevBooking?.groupSize
		) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
				'Flow Type': getAnalyticsFlowType(pricing),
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
		if (paymentMethod === PAYMENT_METHOD.CARD) {
			const cardValidity = validateCardDetailsInBookingData(paymentCard);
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
				paymentMethod,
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
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType } = this.props;
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;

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
		return tour.minPax;
	}

	getBookingStatus() {
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType } = this.props;
		if (
			this.isBookingOnRequest() &&
			flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return BOOKING_STATUS.ON_REQUEST;
		}
		return this.props.booking?.bookingResponse?.status;
	}

	// @ts-expect-error TS(7031): Binding element 'bookingEditSectionProps' implicit... Remove this comment to see the full error message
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
		const {
			host,
			product: { flowType: productFlowType },
			// @ts-expect-error TS(2339): Property 'hsid' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			hsid,
		} = this.props;
		const isWhitelabelHost = isWhitelabel({ host });

		return (
			isWhitelabelHost &&
			productFlowType === NORMAL_BOOKING_FLOW &&
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				hsid,
				true,
			) === VARIANTS.SELECT_PAX_ON_SELECT_SCREEN
		);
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
			return (
				<Container tailwind='mt-5'>
					<PersonSelection
						{...personSelectionProps}
						tourGroupId={this.props.product?.id}
						onPersonSelectionChange={this.onPersonSelectionChange}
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

		return (
			<Container align='center'>
				<ContainerItem>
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
			productTags,
			// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
			flowType,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			booking: { selectedTourId },
			product,
		} = this.props;
		const seatsInfoContent = this.renderSeatsInfo();
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		if (this.shouldSkipPaxSelection()) return null;

		return (
			<Conditional
				if={
					!isReservationFlow(product) &&
					flowType !== BOOKING_FLOW_TYPE.SEATMAP &&
					!this.isCombo
				}
			>
				<Text
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
					className='block'
				>
					{strings.GUESTS}
				</Text>

				<Conditional if={seatsInfoContent}>
					<Container tailwind='mt-1'>{seatsInfoContent}</Container>
				</Conditional>

				<Conditional if={!!paxSelectionInfo}>
					{/* @ts-expect-error TS(2741): Property 'id' is missing in type '{ showHeading: f... Remove this comment to see the full error message */}
					<BookPageBanner
						showHeading={false}
						markdown={paxSelectionInfo}
					/>
				</Conditional>
				{this.getPeopleSectionSection(childrenProps)}
			</Conditional>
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
			changeEncryptedCardValidity,
			onAddressChange,
			paymentCard,
			pricing,
			supportedPaymentMethods,
			paymentGatewayCredentials,
		} = this.props;
		const { forceValidate } = this.state;
		const { profileType } = this.getProcessedData();
		const { paymentGateway, paymentGatewayType } = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway,
		});

		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN) {
			return (
				<AdyenPaymentFields
					lang={lang}
					paymentCard={paymentCard}
					onCardHolderNameChange={onCardHolderNameChange}
					changeEncryptedCardDetails={changeEncryptedCardDetails}
					changeEncryptedCardValidity={changeEncryptedCardValidity}
					onCardFirst6Change={onCardFirst6Change}
					onCardLast4Change={onCardLast4Change}
					forceValidate={forceValidate}
					clientKey={publicKey}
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
			/>
		);
	};

	renderUserInfoSection = (childrenProps: any) => {
		const { forceValidate } = this.state;
		const { productTags } = childrenProps;
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType, product } = this.props;
		const { profileType } = this.getProcessedData();
		const isNotSeatmap = flowType !== BOOKING_FLOW_TYPE.SEATMAP;
		const isReservationFlowType = isReservationFlow(product);
		const showPaxSelectionElem =
			isNotSeatmap && !this.isCombo && !this.shouldSkipPaxSelection();

		return (
			<>
				<Text
					tailwind={
						isNotSeatmap &&
						!isReservationFlowType &&
						showPaxSelectionElem
							? 'mt-5'
							: ''
					}
					className='block'
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
				>
					{strings.CPUD_ENTER_DETAILS}
				</Text>
				<Text
					className='mt-.5 block'
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
				>
					{strings.PMPCMN_BOOK_TEXT}
				</Text>
				<CustomFieldsContainer
					// @ts-expect-error TS(2322): Type '{ productTags: any; forceValidate: boolean; ... Remove this comment to see the full error message
					productTags={productTags}
					forceValidate={forceValidate}
					profileType={profileType}
				/>
			</>
		);
	};

	helpIcon = (
		<Container align='center'>
			<ContainerItem tailwind='ml-1'>
				<HelpBlackSvg className='cursor-pointer w-2 h-2' />
			</ContainerItem>
		</Container>
	);

	renderPaymentSection = () => {
		const {
			supportedPaymentMethods,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
		} = this.props;
		const { forceValidate, paymentMethod } = this.state;
		const {
			pricePayableAsString,
			pricePayable,
			billablePriceAsString,
			billableCurrency,
			currency: displayCurrency,
		} = this.getProcessedData();
		const showcaseOnlyCurrency =
			billablePriceAsString === pricePayableAsString;

		return (
			<>
				<Conditional if={pricePayable > 0}>
					<MultiPaymentMethodSelection
						// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'string | un... Remove this comment to see the full error message
						selectedPaymentMethod={paymentMethod}
						onChange={paymentMethod => {
							this.setState({
								paymentMethod,
								forceValidate: false,
							});
							this.sendPaymentSelectedEvent(
								paymentMethod,
								supportedPaymentMethods,
							);
						}}
						supportedPaymentMethods={supportedPaymentMethods}
						setFieldValue={onSettingCustomPaymentFieldValue}
						customFieldValues={customPaymentFieldValues}
						forceValidate={forceValidate}
						trackPaymentDetailsAdded={
							this.debouncedTrackPaymentDetailsAdded
						}
						renderCardDetails={this.renderSecurePaymentInfo}
					/>
				</Conditional>

				<hr className='border-chalk mt-3' />
				<Container tailwind='mt-4'>
					<Text
						typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
						className='block'
						color={colors.GREY['44']}
					>
						{strings.CP_TOTAL_PAYABLE}:
					</Text>

					<Text
						typeSetLabel={TYPE_LABELS.HEADING_REGULAR}
						className='block'
						color={colors.GREY['44']}
					>
						&nbsp;{pricePayableAsString}
					</Text>
				</Container>

				{!showcaseOnlyCurrency ? (
					<Container tailwind='mt-2 items-center'>
						<ContainerItem>
							<Text
								size='2'
								typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
								color={colors.GREY['44']}
								className='block'
							>
								{strings.formatString(
									strings.CP_YOU_PAY,
									billablePriceAsString || '',
								)}
							</Text>
						</ContainerItem>
						<ContainerItem className='pt-0.5'>
							<BreakupItemTooltip
								tooltipHTML={
									<LP className='block'>
										{billableCurrency
											? strings.formatString(
													strings.CP_BILLABLE
														.DESCRIPTION,
													<b>
														{displayCurrency?.code}
													</b>,
													<b>
														{billableCurrency?.code}
													</b>,
											  )
											: null}
									</LP>
								}
								disableToolTipIcon={false}
								tooltipType='billable currency'
							>
								{/* @ts-expect-error TS(2322): Type 'Element' is not assignable to type 'null | u... Remove this comment to see the full error message */}
								{this.helpIcon}
							</BreakupItemTooltip>
						</ContainerItem>
					</Container>
				) : null}
			</>
		);
	};

	renderPromoCodeSection = () => {
		const {
			booking,
			product,
			pricing,
			onPromoCodeInputChange,
			user,
			onSetPromoCode,
		} = this.props;

		return (
			<PromoCode
				// @ts-expect-error TS(2769): No overload matches this call.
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
				bookButtonText={getBookButtonText()}
			/>
		);
	};

	renderBookButton = () => {
		const { lang } = this.props;
		const { selectionMap, profileType, groupSize, product } =
			this.getProcessedData();

		let deactivated = false;
		if (!this.isCombo) {
			const selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
				(people, total) => (total as any) + (people as any),
				0,
			);
			if (profileType === PROFILE_TYPE.PER_PERSON)
				deactivated =
					(selectedPaxCount as any) < this.getMinNumberOfTickets();
			else if (profileType === PROFILE_TYPE.PER_GROUP)
				deactivated = groupSize <= 0;
		}
		return (
			<Container tailwind='w-full mt-6 mb-10'>
				<CheckoutBookButtonWrapper>
					<CheckoutBookButton
						lang={lang}
						className='product-checkout-button'
						bookingStatus={this.getBookingStatus()}
						onBookNowClick={this.onBookNowClick}
						bookButtonLockStatus={this.getBookButtonLockStatus()}
						bookButtonText={getBookButtonText()}
						showLock
						paymentMethod={this.state.paymentMethod}
						flowType={(this as any).flowType}
						deactivated={deactivated}
						trackGpayExperiment={false}
					/>
				</CheckoutBookButtonWrapper>
			</Container>
		);
	};

	getNormalCheckoutSection = (childrenProps: any) => {
		return (
			<>
				{this.renderUserCountSelection(childrenProps)}
				{this.renderUserInfoSection(childrenProps)}
				{this.renderPromoCodeSection()}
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
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType } = this.props;
		if (
			this.isBookingOnRequest() &&
			flowType !== BOOKING_FLOW_TYPE.SEATMAP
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
			// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
			flowType,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			onDateChange,
			// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTimeChange,
			onPeopleChange,
			// @ts-expect-error TS(2339): Property 'onTourChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTourChange,
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
			onVariantChange,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			setPaymentError,
		} = this.props;
		const { id } = product;
		const { selectedTourId, selectedVariantId } = booking;
		const {
			paymentMethod,
			userSubscribed,
			isBroadwaySessionExpired,
			showLivePricePopup,
			showPriceChangeStrip,
			showLoader,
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
		const bookButtonText = getBookButtonText();
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
		const dismissTimeoutModal = () => {
			remove(RESERVATION_SESSION_STORAGE_KEY);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onDateChange(null);
			onTimeChange({ id, time: null, defaultSelection: true }, true);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
			router.push(getSelectPageURL(id));
		};
		const isReservationFlowType = isReservationFlow(product);

		if (showLoader) {
			return <PageLoader />;
		}

		return (
			<>
				<BookingFlowHeader />

				<Conditional
					if={
						isReservationFlowType &&
						!!savedSessions &&
						!isBroadwaySessionExpired
					}
				>
					{/* @ts-expect-error TS(2741): Property 'isModal' is missing in type '{ expiryTim... Remove this comment to see the full error message */}
					<Timer
						expiryTime={
							new Date(
								savedSessions?.[id]?.[
									selectedVariantId
								].reserveSessionExpiry,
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
					if={isReservationFlowType && isBroadwaySessionExpired}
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

				<Conditional if={paymentMethod !== PAYMENT_METHOD.APPLE_PAY}>
					<PaymentFailureModal
						booking={booking}
						setPaymentError={setPaymentError}
						bookingStatus={this.getBookingStatus()}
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
							<BookingCardCheckout
								// @ts-expect-error TS(2769): No overload matches this call.
								productTags={productTags}
								onBookNowClick={this.onBookNowClick}
								bookingStatus={this.getBookingStatus()}
								bookButtonLockStatus={this.getBookButtonLockStatus()}
								checkboxState={!userSubscribed}
								onCheckboxToggle={this.onCheckboxToggle}
								bookButtonText={bookButtonText}
								paymentMethod={paymentMethod}
								flowType={flowType}
								minNumberofPax={this.getMinNumberOfTickets()}
								seatNumbers={getSeatNumbers(
									savedSessions,
									id,
									selectedVariantId,
								)}
								showPriceChangeStrip={showPriceChangeStrip}
							/>
						</BookingCardCheckoutWrapper>
					</Container>
					<Conditional if={showLivePricePopup}>
						<LivePriceModal
							id={id}
							onCheckout={this.onBookNowClick}
							onClose={this.onLivePriceModalClose}
						/>
					</Conditional>
					<ImageModal {...getExitIntentPopupProps(this)} />
				</ProductBookingWrapper>
			</>
		);
	}
}

// @ts-expect-error TS(2345): Argument of type 'typeof CheckoutScreen' is not as... Remove this comment to see the full error message
export default withCookies(withRouter(CheckoutScreen));
