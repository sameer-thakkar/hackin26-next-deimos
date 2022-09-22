/* Packages */
import React from 'react';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import {
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
	getFontDetailsByLabel,
} from '@headout/aer';

/* Components & Container */
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import ConciergeOnRequest from 'Components/desktop/conciergeOnRequest';
import { notify } from 'Components/common/notify';
import PaymentCardComponent from 'Components/desktop/paymentCardComponent';
import GroupSelection from 'Components/common/groupSelection';
import PersonSelection from 'Components/desktop/personSelection';
import PromoCode from 'Components/common/promoCode';
import BookingEditSection from 'Components/common/bookingEditSection';
import ImageModal from 'Components/desktop/imageModal';
import CustomFieldsContainer from 'Components/desktop/customFields';
import PageLoader from 'Components/common/pageLoader';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BookingCardCheckout from 'Containers/desktop/bookingCardCheckout';
import Conditional from 'Components/common/conditional';
import CheckoutFootnote from 'Containers/common/checkoutFootnote';
import CheckoutInformationalBanner from 'Components/common/informationalBanner';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import PaymentMethodSelection from 'Components/desktop/paymentMethodSelection';
import LP from 'Components/common/localizedTags/localizedParagraph';
import BookPageBanner from 'Components/common/bookPageBanner';
import Timer from 'Components/common/timer';
import MultiPaymentMethodSelection from 'Components/common/multiPaymentMethodSelection';
import SlimModal from 'Components/desktop/genericSlimModal';

/* Constants */
import {
	AVAILABILITY_TYPE,
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	PAYMENT_METHOD,
	EXPRESS_CHECKOUT_OPTIONS,
	PROFILE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { RESERVATION_SESSION_STORAGE_KEY } from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Utils */
import {
	identifyGuestUser,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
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
} from 'Utils/breakupUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import {
	getCheckoutInfoBannerType,
	showPaxSelectionElement,
	showPromoCodeSection,
	showUserDetailsSubtextElement,
} from 'Utils/checkoutScreenUtils';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';
import { hasComboVariants } from 'Utils/productUtils';
import { identifyCardProvider } from 'Utils/paymentUtils';
import { debounce } from 'Utils/gen';
import { read, remove } from 'Utils/sessionStoreUtil';
import {
	getCancellationPolicyByTourId,
	getPaxSelectionDataByTourId,
} from 'Utils/checkoutMetadata';
import {
	getSelectPageURL,
	isReservationFlow,
	isReservedSessionExpired,
} from 'Utils/reserveUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

/* Assets */
import Lightning from 'Static/svg/desktop/lightning.svg';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';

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
	${({ isDesktop }) =>
		getRemValuesForStyling(
			{
				'padding-top': 11,
				'padding-bottom': 13,
			},
			isDesktop,
		)}
	background-color:${({ isSecondary }) =>
		isSecondary ? colors.PURPS_LEVEL_10 : colors.PURPS};
	color: ${({ isSecondary }) => (isSecondary ? colors.PURPS : colors.WHITE)};
	border-radius: 8px;
	width: 100%;
	${({ isHalfWidth }) => isHalfWidth && 'max-width:384px;'}
`;
class CheckoutScreen extends ProductMainCheckoutBase {
	onBookNowClick = () => {
		const { forceValidate, paymentMethod } = this.state;
		if (!forceValidate) {
			this.setState({ forceValidate: true });
		}
		const {
			booking,
			paymentCard,
			onStageChange,
			user,
			paymentMethodsInfo,
			customPaymentFieldValues,
			flowType,
		} = this.props;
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
			paymentMethodsInfo,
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
					callback: (onSuccess, onFailure, applePayInfo) =>
						makeBooking(
							() => {
								onSuccess();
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
					callback: (onSuccess, onFailure, gPayInfo) =>
						makeBooking(
							() => {
								onSuccess();
								onStageChange();
							},
							onFailure,
							gPayInfo,
						),
				});
			} else {
				makeBooking(onStageChange);
			}
		} else {
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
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
			flowType,
		} = this.props;
		const { id } = booking;
		this.setState({ isExitIntentPopupOpen: false });
		const isSeatmap = flowType === BOOKING_FLOW_TYPE.SEATMAP;
		isSeatmap
			? onFetchSeatmapBreakup({ id, booking, pricing })
			: onFetchBreakup({ id, booking, pricing });
		this.setState({
			isBroadwaySessionExpired: isReservedSessionExpired({
				product,
				booking,
			}),
		});
		if (!user) {
			fetchUserDetails({ cookies });
		}
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});
	}

	componentDidUpdate(prevProps, prevState) {
		const {
			booking,
			onFetchBreakup,
			pricing,
			paymentMethodsInfo,
			paymentCard,
			customPaymentFieldValues,
		} = this.props;
		const { checkoutStarted, paymentMethod } = this.state;
		const { selectionMap, groupSize, id } = booking;
		const { pricePayable, promoCodeDiscount, walletCreditsUsed } =
			this.getProcessedData();
		const {
			booking: prevBooking,
			paymentCard: prevPaymentCard,
			customPaymentFieldValues: prevCustomPaymentFieldValues,
			paymentMethodsInfo: prevPaymentMethodsInfo,
		} = prevProps;
		const { paymentMethod: prevPaymentMethod } = prevState;
		const breakup = getBreakupObject(booking);
		// Avoid sending request to Gpay for 0$ payments and switch to the default CTA
		if (
			pricePayable === 0 &&
			(promoCodeDiscount !== 0 || walletCreditsUsed > 0) &&
			(paymentMethod === PAYMENT_METHOD.GOOGLE_PAY || !paymentMethod)
		) {
			this.setState({
				paymentMethod: PAYMENT_METHOD.CARD,
			});
		}

		if (
			paymentMethodsInfo &&
			prevPaymentMethodsInfo?.length !== paymentMethodsInfo?.length &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				paymentMethodsInfo[0]?.paymentMethod,
			)
		) {
			this.setState({
				paymentMethod: paymentMethodsInfo[0]?.paymentMethod,
			});
		}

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
			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					this.sendCheckoutStartedEvent();
				});
			}
		}
		if (
			(selectionMap !== prevBooking?.selectionMap &&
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
			const customFields = paymentMethodsInfo?.find(
				({ paymentMethod: method }) => method === paymentMethod,
			)?.customFields;
			paymentDetailsValidity = !(
				customFields?.length > 0 &&
				customFields.some(
					({ id }) =>
						!customPaymentFieldValues?.[paymentMethod]?.[id],
				)
			);
		}
		if (paymentDetailsValidity && didPaymentDetailsUpdate) {
			this.debouncedTrackPaymentDetailsAdded({
				paymentMethod,
				paymentCard,
			});
		}
	}

	debouncedTrackPaymentDetailsAdded = debounce(
		({ paymentMethod, paymentCard }) => {
			const { pricing, booking } = this.props;
			const { id } = booking;
			const breakup = getBreakupObject(booking);
			const cartValue = getRetailPriceInUSD(breakup);
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				...(paymentMethod === PAYMENT_METHOD.CARD && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
			});
		},
		500,
	);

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
			isSelfCreditProduct,
			isGiftCreditProduct,
			paxValidation,
			paxAvailability,
			tour,
		} = this.getProcessedData();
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
		};
		const groupSelectionProps = {
			finalProfileGroups,
			paxValidation,
			paxAvailability,
			groupSize,
			currency,
			tour,
		};

		return {
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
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
		const { flowType } = this.props;
		if (
			this.isBookingOnRequest() &&
			flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return BOOKING_STATUS.ON_REQUEST;
		}
		return this.props.booking?.bookingResponse?.status;
	}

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

	getPeopleSectionSection({
		profileType,
		personSelectionProps,
		groupSelectionProps,
	}) {
		if (this.isCombo) return null;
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
			(accSum, paxGroup) => paxGroup?.remaining + accSum,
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

	renderUserCountSelection = childrenProps => {
		const {
			id,
			productTags,
			flowType,
			checkoutMetadata,
			booking: { selectedTourId },
			product,
		} = this.props;
		const seatsInfoContent = this.renderSeatsInfo();
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		return (
			<Conditional
				if={
					!isReservationFlow(product) &&
					showPaxSelectionElement({
						flowType,
						productTags,
					}) &&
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
		const { forceValidate, paymentMethodsInfo } = this.state;
		const {
			booking,
			onMonthChange,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onYearChange,
			onAddressChange,
			paymentCard,
			pricing,
		} = this.props;
		const { profileType } = this.getProcessedData();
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
				paymentMethodsInfo={paymentMethodsInfo}
			/>
		);
	};

	renderUserInfoSection = childrenProps => {
		const { forceValidate } = this.state;
		const { isGiftCreditProduct, productTags, isSelfCreditProduct } =
			childrenProps;
		const { flowType, product } = this.props;
		const { profileType } = this.getProcessedData();
		const isNotSeatmap = flowType !== BOOKING_FLOW_TYPE.SEATMAP;
		const isReservationFlowType = isReservationFlow(product);
		const showPaxSelectionElem =
			showPaxSelectionElement({
				flowType,
				productTags,
			}) && !this.isCombo;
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
					{isGiftCreditProduct
						? strings.GIFT_CREDIT_SECTION.USER_DETAILS.HEADING
						: strings.CPUD_ENTER_DETAILS}
				</Text>
				<Conditional if={showUserDetailsSubtextElement(productTags)}>
					<Text
						className='mt-.5 block'
						color={colors.GREY['44']}
						typeSetLabel={TYPE_LABELS.UI_LABEL_REGULAR}
					>
						{isGiftCreditProduct
							? strings.GIFT_CREDIT_SECTION.USER_DETAILS.SUB_TEXT
							: strings.PMPCMN_BOOK_TEXT}
					</Text>
				</Conditional>
				<CustomFieldsContainer
					productTags={productTags}
					isSelfCreditProduct={isSelfCreditProduct}
					isGiftCreditProduct={isGiftCreditProduct}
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
			paymentMethodsInfo,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
		} = this.props;
		const { forceValidate, paymentMethod, showMultiPayments } = this.state;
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
					{showMultiPayments ? (
						<MultiPaymentMethodSelection
							selectedPaymentMethod={paymentMethod}
							onChange={paymentMethod => {
								this.setState({
									paymentMethod,
									forceValidate: false,
								});
								this.sendPaymentSelectedEvent(
									paymentMethod,
									paymentMethodsInfo,
								);
							}}
							paymentMethodsInfo={paymentMethodsInfo}
							setFieldValue={onSettingCustomPaymentFieldValue}
							customFieldValues={customPaymentFieldValues}
							forceValidate={forceValidate}
							trackPaymentDetailsAdded={
								this.debouncedTrackPaymentDetailsAdded
							}
							renderCardDetails={this.renderSecurePaymentInfo}
						/>
					) : (
						<div>
							<PaymentMethodSelection
								selectedPaymentMethod={paymentMethod}
								onChange={paymentMethod => {
									this.setState({
										paymentMethod,
										forceValidate: false,
									});
									this.sendPaymentSelectedEvent(
										paymentMethod,
										paymentMethodsInfo,
									);
								}}
								paymentMethodsInfo={paymentMethodsInfo}
								setFieldValue={onSettingCustomPaymentFieldValue}
								customFieldValues={customPaymentFieldValues}
								forceValidate={forceValidate}
								trackPaymentDetailsAdded={
									this.debouncedTrackPaymentDetailsAdded
								}
								renderCardDetails={this.renderSecurePaymentInfo}
							/>
							<Conditional
								if={paymentMethod === PAYMENT_METHOD.CARD}
							>
								{this.renderSecurePaymentInfo()}
							</Conditional>
						</div>
					)}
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
									billablePriceAsString,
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
								{this.helpIcon}
							</BreakupItemTooltip>
						</ContainerItem>
					</Container>
				) : null}
			</>
		);
	};

	renderPromoCodeSection = childrenProps => {
		const {
			booking,
			product,
			pricing,
			onPromoCodeInputChange,
			user,
			onSetPromoCode,
		} = this.props;
		const { productTags } = childrenProps;
		return (
			<Conditional if={showPromoCodeSection(productTags)}>
				<PromoCode
					booking={booking}
					product={product}
					pricing={pricing}
					onPromoCodeApply={this.handlePromoCodeApply}
					onSetPromoCode={onSetPromoCode}
					onPromoCodeInputChange={onPromoCodeInputChange}
					user={user}
				/>
			</Conditional>
		);
	};

	renderFootnote = () => {
		const { host, isGiftCreditProduct, isSelfCreditProduct, productTags } =
			this.props;
		return (
			<CheckoutFootnote
				onCheckboxToggle={this.onCheckboxToggle}
				host={host}
				productTags={productTags}
				checkboxState={!this.state.userSubscribed}
				isGiftCreditProduct={isGiftCreditProduct}
				isSelfCreditProduct={isSelfCreditProduct}
				bookButtonText={getBookButtonText(
					this.props.paymentMethodsInfo,
					this.state.paymentMethod,
				)}
			/>
		);
	};

	renderBookButton = () => {
		const { lang } = this.props;
		const { selectionMap } = this.getProcessedData();

		let selectedPaxCount;
		if (!this.isCombo) {
			selectedPaxCount = Object.values(selectionMap ?? {}).reduce(
				(people, total) => total + people,
				0,
			);
		}
		return (
			<Container tailwind='w-full mt-6 mb-10'>
				<ContainerItem width='1/2' tailwind='pr-1.5'>
					<CheckoutBookButton
						lang={lang}
						className='product-checkout-button'
						bookingStatus={this.getBookingStatus()}
						onBookNowClick={this.onBookNowClick}
						bookButtonLockStatus={this.getBookButtonLockStatus()}
						bookButtonText={getBookButtonText(
							this.props.paymentMethodsInfo,
							this.state.paymentMethod,
						)}
						showLock
						paymentMethod={this.state.paymentMethod}
						flowType={this.flowType}
						deactivated={
							this.isCombo
								? false
								: selectedPaxCount <
								  this.getMinNumberOfTickets()
						}
					/>
				</ContainerItem>
			</Container>
		);
	};

	getNormalCheckoutSection = childrenProps => {
		return (
			<>
				{this.renderUserCountSelection(childrenProps)}
				{this.renderUserInfoSection(childrenProps)}
				{this.renderPromoCodeSection(childrenProps)}
				{this.renderPaymentSection()}
				{this.renderFootnote(childrenProps)}
				{this.renderBookButton()}
			</>
		);
	};

	getConciergeOnRequestSection = childrenProps => (
		<div className='product-page-center'>
			{this.getPeopleSectionSection(childrenProps)}
			<ConciergeOnRequest />
		</div>
	);

	getCheckoutSection = childrenProps => {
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
			paymentMethodsInfo,
			flowType,
			router,
			onDateChange,
			onTimeChange,
			onPeopleChange,
			onTourChange,
			onVariantChange,
			checkoutMetadata,
		} = this.props;
		const { id } = product;
		const { selectedTourId, selectedVariantId } = booking;
		const breakup = getBreakupObject(booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const { paymentMethod, userSubscribed, isBroadwaySessionExpired } =
			this.state;
		const cancellationPolicy = getCancellationPolicyByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const childrenProps = this.getChildrenProps();
		const bookButtonText = getBookButtonText(
			paymentMethodsInfo,
			paymentMethod,
		);
		const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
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
			router.push(getSelectPageURL(id));
		};
		const isReservationFlowType = isReservationFlow(product);
		return (
			<>
				<BookingFlowHeader />
				<Conditional
					if={
						isReservationFlowType &&
						!!savedSessions &&
						isBroadwaySessionExpired === false
					}
				>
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
					<SlimModal onDismiss={dismissTimeoutModal}>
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
								<Button onClick={dismissTimeoutModal} isDesktop>
									{strings.BROADWAY_SELECT.TIMEOUT_CTA_TEXT}
								</Button>
							</ModalCTAWrapper>
						</ModalCTASectionWrapper>
					</SlimModal>
				</Conditional>

				<Conditional if={paymentMethod !== PAYMENT_METHOD.APPLE_PAY}>
					<PaymentFailureModal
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
									cancellationPolicy={cancellationPolicy}
									type={getCheckoutInfoBannerType({
										productTags,
									})}
									booking={booking}
								/>
								{this.getCheckoutSection(childrenProps)}
							</Container>
						</ContainerItem>

						<ContainerItem
							width='1/3'
							tailwind='ml-3 items-start mb-8'
							style={{ maxWidth: 384 }}
						>
							<BookingCardCheckout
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
							/>
						</ContainerItem>
					</Container>

					<ImageModal {...getExitIntentPopupProps(this)} />
				</ProductBookingWrapper>
			</>
		);
	}
}

export default withCookies(withRouter(CheckoutScreen));
