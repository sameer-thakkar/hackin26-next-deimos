import React from 'react';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import exitIntentDetector from 'ouibounce';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import CheckoutHeader from './headerBookingFlow';
import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	CUSTOM_DIMENSIONS_KEYS,
	PAYMENT_METHOD,
	PROFILE_TYPE,
} from 'Constants/constants';
import {
	identifyGuestUser,
	sendVariableToDataLayer,
	trackEvent,
} from 'Utils/analytics';
import { getSelectedInventory, isOnRequest } from 'Utils/bookingUtils';
import { validateBookingData } from 'Utils/bookingValidationUtils';
import {
	getBreakup,
	getCurrency,
	getOriginalPrice,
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
import {
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import Lightning from 'Static/svg/desktop/lightning.svg';
import BookingCardCheckout from './bookingCardCheckout';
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
import { formatPrice } from 'Utils/gen';
import PaymentMethodSelection from 'Components/desktop/paymentMethodSelection';
import {
	getBookButtonText,
	getExperiencePolicyInfo,
	getExperienceDurationInHrs,
	isInfoRequiredForAllPax,
	getMinAgeForTickets,
} from 'Utils/bookingFlowUtils';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import CancellationInsuranceSection from 'Components/common/cancellationInsuranceSection';
import { fromJS } from 'immutable';
import {
	getCancellationInsuranceIdsMap,
	getCancellationInsuranceTours,
} from 'Utils/variantUtils';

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
		const breakup = getBreakup(booking);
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
		const { tourMap } = pricing;
		const { id, selectedTourId } = booking;
		const {
			cancellationInsuranceTourId,
			originalTourId,
		} = getCancellationInsuranceIdsMap(tourMap, selectedTourId);
		if (cancellationInsuranceTourId && originalTourId) {
			let modifiedBooking = fromJS({ ...booking.toJS() });
			modifiedBooking = modifiedBooking.set(
				'selectedTourId',
				String(selectedTourId) === String(originalTourId)
					? cancellationInsuranceTourId
					: originalTourId,
			);
			onFetchBreakup({ id, booking: modifiedBooking, pricing });
		}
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
		const { selectionMap, groupSize, id, selectedTourId } = booking;
		const { booking: prevBooking } = prevProps;
		const breakup = getBreakup(booking);
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		if (breakup) {
			if (breakup !== getBreakup(prevBooking)) {
				sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: getRetailPriceInUSD(breakup),
				});
			}
			if (!checkoutStarted) {
				this.setState({ checkoutStarted: true }, () => {
					this.sendCheckoutStartedEvent();
					this.sendCheckoutStartedEventForCredits();
				});
			}
		}
		if (
			selectionMap !== prevBooking.get('selectionMap') ||
			groupSize !== prevBooking.get('groupSize')
		) {
			const { tourMap } = pricing;
			const {
				cancellationInsuranceTourId,
				originalTourId,
			} = getCancellationInsuranceIdsMap(tourMap, selectedTourId);
			if (cancellationInsuranceTourId && originalTourId) {
				let modifiedBooking = fromJS({ ...booking.toJS() });
				modifiedBooking = modifiedBooking.set(
					'selectedTourId',
					cancellationInsuranceTourId,
				);
				onFetchBreakup({ id, booking: modifiedBooking, pricing });
			}
			onFetchBreakup({ id, booking, pricing });
		}
		if (selectedTourId !== prevBooking.get('selectedTourId')) {
			onFetchBreakup({ id, booking, pricing });
		}
	}

	sendCheckoutStartedEventForCredits = () => {
		const {
			booking,
			isGiftCreditProduct,
			isSelfCreditProduct,
		} = this.props;
		const { id } = booking;
		const breakup = getBreakup(booking);
		let cartValue;
		if (breakup) {
			const currency = getCurrency(breakup);
			cartValue = formatPrice(getOriginalPrice(breakup), currency);
		}
		if (isGiftCreditProduct || isSelfCreditProduct) {
			trackEvent({
				eventName: 'Checkout Started',
				'Tour Group ID': id,
				'Is Group': false,
				'Flow Type': ANALYTICS_FLOW_TYPE.GIFT_CREDITS,
				'Cart Value': cartValue,
			});
		}
	};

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

	getPeopleSectionSection({
		profileType,
		personSelectionProps,
		groupSelectionProps,
	}) {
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

	renderUserCountSelection = childrenProps => (
		<Conditional
			if={showPaxSelectionElement({
				flowType: this.flowType,
				productTags: this.props.productTags,
			})}
		>
			<Text
				size='3'
				family='heading'
				weight='bold'
				tailwind='leading-none'
			>
				<LSpan style={{ lineHeight: 1 }}>
					{' '}
					{strings.PMPCMN_GUESTS}
				</LSpan>
			</Text>
			<Container tailwind='mt-1'>{this.renderSeatsInfo()}</Container>
			<Container tailwind='mt-4'>
				{this.getPeopleSectionSection(childrenProps)}
			</Container>
		</Conditional>
	);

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
		const showPaxSelectionElem = showPaxSelectionElement({
			flowType: this.flowType,
			productTags,
		});
		return (
			<>
				<Text
					size='3'
					family='heading'
					weight='bold'
					tailwind={
						isNotSeatmap && showPaxSelectionElem
							? 'mt-6 leading-none'
							: 'leading-none'
					}
				>
					<LSpan style={{ lineHeight: 1 }}>
						{isGiftCreditProduct
							? strings.GIFT_CREDIT_SECTION.USER_DETAILS.HEADING
							: strings.PMPCMN_ENTER_DETAILS}
					</LSpan>
				</Text>
				<Conditional if={showUserDetailsSubtextElement(productTags)}>
					<Text size='2' tailwind='mt-1' color='grey'>
						<LSpan>
							{isGiftCreditProduct
								? strings.GIFT_CREDIT_SECTION.USER_DETAILS
										.SUB_TEXT
								: strings.PMPCMN_BOOK_TEXT}
						</LSpan>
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
			billableCurrency: { localSymbol },
		} = this.getProcessedData();
		const showcaseOnlyCurrency =
			billablePriceAsString === pricePayableAsString;
		return (
			<>
				<Conditional if={pricePayable > 0}>
					<Text
						size='3'
						family='heading'
						weight='bold'
						tailwind='mt-8'
					>
						<LSpan> {strings.PMPCMN_ENTER_PAYMENT_DETAILS}</LSpan>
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
				<Container>
					<Text size='2' weight={'bold'} tailwind='mt-4'>
						{strings.CP_TOTAL_PAYABLE}:
					</Text>

					<Text size='2' tailwind='mt-4'>
						&nbsp;{pricePayableAsString}
					</Text>
				</Container>

				{!showcaseOnlyCurrency ? (
					<Text size='2' weight='bold' tailwind='mt-2'>
						{strings.CP_TOTAL_PAYABLE} (in {localSymbol.trim()}):{' '}
						{billablePriceAsString}
					</Text>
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
		<Container tailwind='w-full mb-10'>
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

	renderCancellationInsuranceCheckBox = () => {
		const {
			id,
			pricing: { tourMap },
		} = this.props;
		const cancellationInsuranceTours = getCancellationInsuranceTours(
			tourMap,
		);
		return (
			<Conditional
				if={
					cancellationInsuranceTours &&
					cancellationInsuranceTours.length > 0
				}
			>
				<CancellationInsuranceSection id={id} />
			</Conditional>
		);
	};

	getNormalCheckoutSection = childrenProps => (
		<>
			{this.renderUserCountSelection(childrenProps)}
			{this.renderCancellationInsuranceCheckBox()}
			{this.renderUserInfoSection(childrenProps)}
			{this.renderPromoCodeSection(childrenProps)}
			{this.renderPaymentSection()}
			{this.renderFootnote(childrenProps)}
			{this.renderBookButton()}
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
			isSingleVariantDiscountedFuture,
			paymentMethodsInfo,
		} = this.props;
		const breakup = getBreakup(booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const pricePayableBreakup = getPricePayableBreakup(breakup);
		const { paymentMethod, userSubscribed } = this.state;
		const { selectedTourId } = booking;
		const { cancellationPolicy } = product;
		const selectedVariantCancellationPolicy =
			cancellationPolicy && cancellationPolicy.get(`${selectedTourId}`)
				? cancellationPolicy.get(`${selectedTourId}`)
				: null;
		const childrenProps = this.getChildrenProps();
		const { finalProfilePersons } = childrenProps.personSelectionProps;
		const bookButtonText = getBookButtonText(
			paymentMethodsInfo,
			paymentMethod,
		);
		const minAge = getMinAgeForTickets(id, finalProfilePersons);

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
				<CheckoutHeader
					productTags={productTags}
					isSelfCreditProduct={isSelfCreditProduct}
					isGiftCreditProduct={isGiftCreditProduct}
					isSingleVariantDiscountedFuture={
						isSingleVariantDiscountedFuture
					}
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
									selectedVariantCancellationPolicy={
										selectedVariantCancellationPolicy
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
							tailwind='ml-3 items-start'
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
								isSingleVariantDiscountedFuture={
									isSingleVariantDiscountedFuture
								}
								bookButtonText={bookButtonText}
							/>
						</ContainerItem>
					</Container>
					<SelectionAndCheckoutFaqs
						id={id}
						checkoutPageData={{
							cancellationPolicy:
								detailedCancellationPolicy ?? null,
							bookingFee:
								pricePayableBreakup?.getIn([3, 'name']) ===
									'Fees' &&
								pricePayableBreakup?.getIn([3, 'value']) > 0,
							minAge: minAge,
							isFixedDuration: !!experienceDuration,
							experienceDuration,
							isInfoRequiredForAllPax: isInfoRequiredForAllPax(
								booking,
							),
							showTicketsForChildrenQuestion: id !== '13942', // TODO: highly specific, refactor this
						}}
					/>

					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			</>
		);
	}
}

export default withCookies(withRouter(CheckoutScreen));
