import React from 'react';
import { withRouter } from 'react-router';
import { withCookies } from 'react-cookie';
import exitIntentDetector from 'ouibounce';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import CheckoutHeader from 'Containers/desktop/checkoutHeader';
import {
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	PROFILE_TYPE,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';
import BookingUtils from 'Utils/bookingUtils';
import { validateBookingData } from 'Utils/validationUtils';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import ConciergeOnRequest from 'Components/desktop/conciergeOnRequest';
import { notify } from 'Components/core/common/notify';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import PaymentCardComponent from 'Components/desktop/paymentCardComponent';
import GroupSelection from 'Components/desktop/groupSelection';
import PersonSelection from 'Components/desktop/personSelection';
import PromoCode from 'Components/desktop/promoCode';
import BookingEditSection from 'Components/common/bookingEditSection';
import ImageModal from 'Components/desktop/imageModal';
import CustomFieldsContainer from 'Components/desktop/customFields';
import PageLoader from 'Components/core/common/pageLoader';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import {
	Container,
	ContainerItem,
	Icon,
	Image,
	TextBlock as Text,
} from '@headout/aer';
import lightning from 'Static/svg/desktop/lightning';
import BookingCardCheckout from 'Containers/desktop/bookingCardCheckout';
import { strings } from 'Constants/strings';
import Conditional from 'Components/core/common/conditional';
import { CHECKOUT_VERSION } from '../../../config/vars';
import ImageUtils from 'Utils/imageUtils';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import CancellationUptoBanner from 'Components/common/cancellationUptoBanner';

class CheckoutScreen extends ProductMainCheckoutBase {
	onBookNowClick = () => {
		if (this.state.forceValidate !== true) {
			this.setState({ forceValidate: true });
		}

		const { booking, paymentCard, onStageChange, user } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const { maxNumber } = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			maxNumber,
		});

		const isSeatmap = this.flowType === BOOKING_FLOW_TYPE.SEATMAP;

		if (bookingDataValidity.isValid) {
			if (!user) {
				Analytics.identifyGuestUser(booking);
			}
			isSeatmap
				? this.makeSeatmapBooking(onStageChange)
				: this.makeBooking(onStageChange);
		} else {
			notify.show(bookingDataValidity.error, 'error', 3000);
		}
	};

	componentDidMount() {
		Analytics.trackEvent({
			eventName: 'Experiment Viewed',
			experiment_name: 'checkout-ab',
			experiment_variant: CHECKOUT_VERSION,
		});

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

		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
	}

	componentDidUpdate(prevProps) {
		const { booking, onFetchBreakup, pricing } = this.props;
		const { selectionMap, groupSize, id } = booking;
		const { profileType } = this.getProcessedData();
		if (
			selectionMap !== prevProps.booking.get('selectionMap') ||
			groupSize !== prevProps.booking.get('groupSize')
		) {
			this.sendCheckoutAnalyticEvents(profileType);
			onFetchBreakup({ id, booking, pricing });
		}
		this.checkAndEnableAbandonmentTracker(this.props);
	}

	sendAnalyticEvents() {
		super.sendAnalyticEvents();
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
		const { remaining, availability } = BookingUtils.getSelectedInventory(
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
					<Icon src={lightning} height={2} />
				</ContainerItem>
				<ContainerItem tailwind='ml-1'>
					<Text size='2'>{remainingText}</Text>
				</ContainerItem>
			</Container>
		);
	};

	renderUserCountSelection = childrenProps => (
		<Conditional if={this.flowType !== BOOKING_FLOW_TYPE.SEATMAP}>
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

	renderSecurePaymentInfo() {
		const { forceValidate } = this.state;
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
			/>
		);
	}

	renderUserInfoSection = () => {
		const { forceValidate } = this.state;
		const { profileType } = this.getProcessedData();
		const isNotSeatmap = this.flowType !== BOOKING_FLOW_TYPE.SEATMAP;
		return (
			<React.Fragment>
				<Text
					size='3'
					family='heading'
					weight='bold'
					tailwind={
						isNotSeatmap ? 'mt-6 leading-none' : 'leading-none'
					}
				>
					<LSpan style={{ lineHeight: 1 }}>
						{' '}
						{strings.PMPCMN_ENTER_DETAILS}
					</LSpan>
				</Text>
				<Text size='2' tailwind='mt-1' color='grey'>
					<LSpan> {strings.PMPCMN_BOOK_TEXT}</LSpan>
				</Text>

				<CustomFieldsContainer
					forceValidate={forceValidate}
					profileType={profileType}
				/>
			</React.Fragment>
		);
	};

	renderPaymentSection = () => {
		const {
			pricePayableAsString,
			pricePayable,
			billablePriceAsString,
			billableCurrency,
		} = this.getProcessedData();
		const showcaseOnlyCurrency =
			billablePriceAsString === pricePayableAsString;
		return (
			<React.Fragment>
				<Conditional if={pricePayable > 0}>
					<Text
						size='3'
						family='heading'
						weight='bold'
						tailwind='mt-10'
					>
						<LSpan> {strings.PMPCMN_ENTER_PAYMENT_DETAILS}</LSpan>
					</Text>
					{this.renderSecurePaymentInfo()}
					<Container>
						<Image
							fit='contain'
							style={{ width: 250 }}
							tailwind='mt-2'
							src={ImageUtils.getImgixUrl({
								url:
									'https://cdn-s3.headout.com/assets/images/checkout/security-compilance.jpg',
								height: 16,
								quality: 50,
							})}
						/>
					</Container>
				</Conditional>

				<hr className='border-chalk mt-5' />

				<Text
					size='2'
					weight={showcaseOnlyCurrency ? 'bold' : null}
					tailwind='mt-4'
				>
					{strings.CP_TOTAL_PAYABLE}: {pricePayableAsString}
				</Text>

				{!showcaseOnlyCurrency ? (
					<Text size='2' weight='bold' tailwind='mt-2'>
						{strings.CP_TOTAL_PAYABLE} (in{' '}
						{billableCurrency.get('localSymbol').trim()}):{' '}
						{billablePriceAsString}
					</Text>
				) : null}
			</React.Fragment>
		);
	};

	renderPromoCodeSection = () => {
		const {
			booking,
			product,
			onPromoCodeInputChange,
			user,
			onSetPromoCode,
		} = this.props;
		return (
			<PromoCode
				booking={booking}
				product={product}
				onPromoCodeApply={this.handlePromoCodeApply}
				onSetPromoCode={onSetPromoCode}
				onPromoCodeInputChange={onPromoCodeInputChange}
				user={user}
			/>
		);
	};

	renderFootnote = () => (
		<CheckoutFootnote
			onCheckboxToggle={this.onCheckboxToggle}
			host={this.props.host}
			checkboxState={this.state.userSubscribed}
		/>
	);

	renderBookButton = () => (
		<Container tailwind='w-full mb-10'>
			<ContainerItem width='1/2' tailwind='pr-1.5'>
				<CheckoutBookButton
					className='product-checkout-button'
					bookingStatus={this.getBookingStatus()}
					onBookNowClick={this.onBookNowClick}
					bookButtonLockStatus={this.getBookButtonLockStatus()}
				/>
			</ContainerItem>
		</Container>
	);

	getNormalCheckoutSection = childrenProps => (
		<React.Fragment>
			{this.renderUserCountSelection(childrenProps)}
			{this.renderUserInfoSection()}
			{this.renderPromoCodeSection()}
			{this.renderPaymentSection()}
			{this.renderFootnote()}
			{this.renderBookButton()}
		</React.Fragment>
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
		return BookingUtils.isOnRequest(pricing, booking, cookies);
	};

	render() {
		const { product, booking } = this.props;
		const breakup = getBreakup(booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const { selectedTourId } = booking;
		const { cancellationPolicy } = product;
		const selectedVariantCancellationPolicy =
			cancellationPolicy && cancellationPolicy.get(`${selectedTourId}`)
				? cancellationPolicy.get(`${selectedTourId}`)
				: null;
		const childrenProps = this.getChildrenProps();
		return (
			<React.Fragment>
				<CheckoutHeader />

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
								<CancellationUptoBanner
									selectedVariantCancellationPolicy={
										selectedVariantCancellationPolicy
									}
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
								onBookNowClick={this.onBookNowClick}
								bookingStatus={this.getBookingStatus()}
								bookButtonLockStatus={this.getBookButtonLockStatus()}
								checkboxState={this.state.userSubscribed}
								onCheckboxToggle={this.onCheckboxToggle}
							/>
						</ContainerItem>
					</Container>

					<ImageModal
						{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
					/>
				</div>
			</React.Fragment>
		);
	}
}

export default withCookies(withRouter(CheckoutScreen));
