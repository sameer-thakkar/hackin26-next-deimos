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
} from '@headout/aer';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import {
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	TYPE_LABELS,
} from 'Constants/constants';
import { identifyGuestUser, sendVariableToDataLayer } from 'Utils/analytics';
import { getSelectedInventory, isOnRequest } from 'Utils/bookingUtils';
import { validateBookingData } from 'Utils/bookingValidationUtils';
import {
	getBreakupObject,
	getPricePayable,
	getPricePayableBreakup,
	getRetailPriceInUSD,
} from 'Utils/breakupUtils';
import ConciergeOnRequest from 'Components/desktop/conciergeOnRequest';
import { notify } from 'Components/common/notify';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import PaymentCardComponent from 'Components/desktop/paymentCardComponent';
import GroupSelection from 'Components/desktop/groupSelection';
import PersonSelection from 'Components/desktop/personSelection';
import PromoCode from 'Components/desktop/promoCode';
import BookingEditSection from 'Components/common/bookingEditSection';
import ImageModal from 'Components/desktop/imageModal';
import CustomFieldsContainer from 'Components/desktop/customFields';
import PageLoader from 'Components/common/pageLoader';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Lightning from 'Static/svg/desktop/lightning.svg';
import BookingCardCheckout from 'Containers/desktop/bookingCardCheckout';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import CheckoutInformationalBanner from 'Components/common/informationalBanner';
import {
	getCheckoutInfoBannerType,
	showPaxSelectionElement,
	showPromoCodeSection,
	showUserDetailsSubtextElement,
} from 'Utils/checkoutScreenUtils';
import PaymentMethodSelection from 'Components/desktop/paymentMethodSelection';
import {
	getBookButtonText,
	getExperienceDurationInHrs,
	getExperiencePolicyInfo,
	getMinAgeForTickets,
	isComboVariant,
	isInfoRequiredForAllPax,
} from 'Utils/bookingFlowUtils';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';
import colors from 'Static/typography/colors';

const Separator = styled.hr`
	border-color: ${colors.GREY.E2};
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
		} = this.props;
		const breakup = getBreakupObject(booking);
		const finalPrice = getPricePayable(breakup);
		const { maxNumber } = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			maxNumber,
			paymentMethod,
			paymentMethodsInfo,
			customPaymentFieldValues,
			isCombo: this.isCombo,
		});
		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;
		if (bookingDataValidity.isValid) {
			if (!user) {
				identifyGuestUser(booking);
			}
			this.sendBookButtonClickedEvent();
			isSeatmap
				? this.makeSeatmapBooking(onStageChange)
				: this.makeBooking(onStageChange);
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
		} = this.props;
		const { id } = booking;
		this.setState({ isExitIntentPopupOpen: false });
		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;
		isSeatmap
			? onFetchSeatmapBreakup({ id, booking, pricing })
			: onFetchBreakup({ id, booking, pricing });

		if (!user) {
			fetchUserDetails({ cookies });
		}
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));
	}

	componentDidUpdate(prevProps) {
		const {
			booking,
			onFetchBreakup,
			pricing,
			paymentMethodsInfo,
		} = this.props;
		const { checkoutStarted, paymentMethod } = this.state;
		const { selectionMap, groupSize, id } = booking;
		const { booking: prevBooking } = prevProps;
		const breakup = getBreakupObject(booking);
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		if (breakup) {
			if (breakup !== getBreakupObject(prevBooking)) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});
			}
			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					this.sendCheckoutStartedEvent();
				});
			}
		}
		if (
			selectionMap !== prevBooking.get('selectionMap') ||
			groupSize !== prevBooking.get('groupSize')
		) {
			onFetchBreakup({ id, booking, pricing });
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
			minNumber,
			maxNumber,
			originalProfilePersons,
			originalProfileGroups,
			cashbackAmount,
			cashbackAmountAsString,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
		} = this.getProcessedData();

		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;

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
			selectionMap,
			minNumber,
			maxNumber,
			currency,
			originalProfilePersons,
		};
		const groupSelectionProps = {
			finalProfileGroups,
			originalProfileGroups,
			minNumber,
			maxNumber,
			groupSize,
			currency,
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

	getBookingStatus() {
		if (
			this.isBookingOnRequest() &&
			this.flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return BOOKING_STATUS.ON_REQUEST;
		}
		return this.props.booking.getIn(['bookingResponse', 'status']);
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
		this.props.booking?.get('selectedVariantId'),
	);

	getPeopleSectionSection({
		profileType,
		personSelectionProps,
		groupSelectionProps,
	}) {
		if (this.isCombo) return null;
		if (profileType === PROFILE_TYPE.PER_PERSON) {
			return (
				<PersonSelection
					{...personSelectionProps}
					tourGroupId={this.props.product.get('id')}
					onPersonSelectionChange={this.onPersonSelectionChange}
				/>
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
		const { remaining, availability } = getSelectedInventory(
			pricing,
			booking,
		);
		let remainingText = null;

		if (availability !== 'LIMITED') return null;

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
				<ContainerItem tailwind='ml-1'>
					<Text size='2'>{remainingText}</Text>
				</ContainerItem>
			</Container>
		);
	};

	renderUserCountSelection = childrenProps => {
		const { productTags } = this.props;
		return (
			<Conditional
				if={
					showPaxSelectionElement({
						flowType: this.flowType,
						productTags,
					}) && !this.isCombo
				}
			>
				<Text
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
					className='block'
				>
					{strings.GUESTS}
				</Text>
				<Container tailwind='mt-1'>{this.renderSeatsInfo()}</Container>
				<Container tailwind='mt-4'>
					{this.getPeopleSectionSection(childrenProps)}
				</Container>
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
		const {
			isGiftCreditProduct,
			productTags,
			isSelfCreditProduct,
		} = childrenProps;
		const { profileType } = this.getProcessedData();
		const isNotSeatmap = this.flowType !== BOOKING_FLOW_TYPE.SEATMAP;
		const showPaxSelectionElem =
			showPaxSelectionElement({
				flowType: this.flowType,
				productTags,
			}) && !this.isCombo;
		return (
			<>
				<Text
					tailwind={
						isNotSeatmap && showPaxSelectionElem ? 'mt-6' : ''
					}
					className='block'
					color={colors.GREY['44']}
					typeSetLabel={TYPE_LABELS.HEADING_LARGE}
				>
					{isGiftCreditProduct
						? strings.GIFT_CREDIT_SECTION.USER_DETAILS.HEADING
						: strings.PMPCMN_ENTER_DETAILS}
				</Text>
				<Conditional if={showUserDetailsSubtextElement(productTags)}>
					<Text
						className='mt-1 block'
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
					<Text
						tailwind='mt-6'
						typeSetLabel={TYPE_LABELS.HEADING_LARGE}
						color={colors.GREY['44']}
						className='block'
					>
						<LSpan className='block'>
							{' '}
							{strings.PMPCMN_ENTER_PAYMENT_DETAILS}
						</LSpan>
					</Text>
					<Conditional if={paymentMethodsInfo?.length > 1}>
						<PaymentMethodSelection
							selectedPaymentMethod={paymentMethod}
							onChange={paymentMethod =>
								this.setState({
									paymentMethod,
									forceValidate: false,
								})
							}
							paymentMethodsInfo={paymentMethodsInfo}
							setFieldValue={onSettingCustomPaymentFieldValue}
							customFieldValues={customPaymentFieldValues}
							forceValidate={forceValidate}
						/>
					</Conditional>
					<Conditional if={paymentMethod === PAYMENT_METHOD.CARD}>
						{this.renderSecurePaymentInfo()}
					</Conditional>
				</Conditional>

				<hr className='border-chalk mt-5' />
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
						<ContainerItem>
							<BreakupItemTooltip
								tooltipHTML={
									<LP className='block'>
										{billableCurrency
											? strings.formatString(
													strings.CP_BILLABLE
														.DESCRIPTION,
													<b>
														{displayCurrency.get(
															'code',
														)}
													</b>,
													<b>
														{billableCurrency.get(
															'code',
														)}
													</b>,
											  )
											: null}
									</LP>
								}
								disableToolTipIcon={false}
								triggerCondition='click'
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
		const {
			host,
			isGiftCreditProduct,
			isSelfCreditProduct,
			productTags,
		} = this.props;
		return (
			<CheckoutFootnote
				onCheckboxToggle={this.onCheckboxToggle}
				host={host}
				productTags={productTags}
				checkboxState={this.state.userSubscribed}
				isGiftCreditProduct={isGiftCreditProduct}
				isSelfCreditProduct={isSelfCreditProduct}
				bookButtonText={getBookButtonText(
					this.props.paymentMethodsInfo,
					this.state.paymentMethod,
				)}
			/>
		);
	};

	renderBookButton = () => (
		<Container tailwind='w-full mt-4 mb-10'>
			<ContainerItem width='1/2' tailwind='pr-1.5'>
				<CheckoutBookButton
					className='product-checkout-button'
					bookingStatus={this.getBookingStatus()}
					onBookNowClick={this.onBookNowClick}
					bookButtonLockStatus={this.getBookButtonLockStatus()}
					bookButtonText={getBookButtonText(
						this.props.paymentMethodsInfo,
						this.state.paymentMethod,
					)}
				/>
			</ContainerItem>
		</Container>
	);

	getNormalCheckoutSection = childrenProps => (
		<>
			{this.renderUserCountSelection(childrenProps)}
			{this.renderUserInfoSection(childrenProps)}
			{this.renderPromoCodeSection(childrenProps)}
			{this.renderPaymentSection()}
			{this.renderFootnote(childrenProps)}
			{this.renderBookButton()}
			<Conditional if={!this.isCombo}>
				<Separator />
			</Conditional>
		</>
	);

	getConciergeOnRequestSection = childrenProps => (
		<div className='product-page-center'>
			{this.getPeopleSectionSection(childrenProps)}
			<ConciergeOnRequest />
		</div>
	);

	getCheckoutSection = childrenProps => {
		if (
			this.isBookingOnRequest() &&
			this.flowType !== BOOKING_FLOW_TYPE.SEATMAP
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
			pricing,
			isGiftCreditProduct,
			isSelfCreditProduct,
			id,
			productTags,
			isSingleTourDiscountedFuture,
			paymentMethodsInfo,
		} = this.props;
		const { selectedTourId } = booking;
		const breakup = getBreakupObject(booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const pricePayableBreakup = getPricePayableBreakup(breakup);
		const { paymentMethod, userSubscribed } = this.state;
		const { cancellationPolicy } = product;
		const selectedTourCancellationPolicy =
			cancellationPolicy && cancellationPolicy.get(`${selectedTourId}`)
				? cancellationPolicy.get(`${selectedTourId}`)
				: null;
		const childrenProps = this.getChildrenProps();
		const { finalProfilePersons } = childrenProps.personSelectionProps;
		const bookButtonText = getBookButtonText(
			paymentMethodsInfo,
			paymentMethod,
		);
		const { minAge, isTicketRequiredForMinAge } =
			getMinAgeForTickets(id, finalProfilePersons) ?? {};

		const experiencePolicyInfo = getExperiencePolicyInfo(
			pricing,
			booking,
			product,
			true,
		);
		let detailedCancellationPolicy;
		if (
			!experiencePolicyInfo.isStrictBookingPolicy &&
			typeof experiencePolicyInfo.amendableUntil === 'object' &&
			experiencePolicyInfo.isStrictBookingPolicy !== null
		) {
			const {
				date,
				time,
				month,
				year,
			} = experiencePolicyInfo.amendableUntil;
			detailedCancellationPolicy = strings.formatString(
				strings.FREE_CANCELLATION_BANNER
					.CANCELLATION_UNTIL_X_DATE_Y_TIME,
				time,
				date,
				month,
				year,
			);
		}

		const experienceDuration = getExperienceDurationInHrs(
			selectedTourId,
			pricing,
		);
		return (
			<>
				<BookingFlowHeader
					productTags={productTags}
					isSelfCreditProduct={isSelfCreditProduct}
					isGiftCreditProduct={isGiftCreditProduct}
					isSingleTourDiscountedFuture={isSingleTourDiscountedFuture}
				/>

				<div className='product-booking-wrapper'>
					<Container
						justify='between'
						maxWidth={1248}
						minWidth={1048}
						tailwind='w-full ml-auto mr-auto'
						style={{ marginTop: 60 }}
					>
						<ContainerItem width='2/3'>
							<Container direction='col' tailwind='w-full'>
								<CheckoutInformationalBanner
									selectedTourCancellationPolicy={
										selectedTourCancellationPolicy
									}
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
							style={{ maxWidth: 360 }}
						>
							<BookingCardCheckout
								productTags={productTags}
								isSelfCreditProduct={isSelfCreditProduct}
								isGiftCreditProduct={isGiftCreditProduct}
								onBookNowClick={this.onBookNowClick}
								bookingStatus={this.getBookingStatus()}
								bookButtonLockStatus={this.getBookButtonLockStatus()}
								checkboxState={userSubscribed}
								onCheckboxToggle={this.onCheckboxToggle}
								isSingleTourDiscountedFuture={
									isSingleTourDiscountedFuture
								}
								bookButtonText={bookButtonText}
							/>
						</ContainerItem>
					</Container>
					<Conditional if={!this.isCombo}>
						<SelectionAndCheckoutFaqs
							id={id}
							checkoutPageData={{
								cancellationPolicy:
									detailedCancellationPolicy ?? null,
								bookingFee:
									pricePayableBreakup?.getIn([3, 'name']) ===
										'Fees' &&
									pricePayableBreakup?.getIn([3, 'value']) >
										0,
								minAge,
								isTicketRequiredForMinAge,
								isFixedDuration: !!experienceDuration,
								experienceDuration,
								isInfoRequiredForAllPax: isInfoRequiredForAllPax(
									booking,
								),
							}}
							noSeparator
						/>
					</Conditional>

					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			</>
		);
	}
}

export default withCookies(withRouter(CheckoutScreen));
