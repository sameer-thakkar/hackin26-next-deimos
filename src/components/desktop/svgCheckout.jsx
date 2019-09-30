import React from 'react';
import { withRouter } from 'react-router';
import { withCookies } from 'react-cookie';
import exitIntentDetector from 'ouibounce';
import { ProductMainCheckout as ProductMainCheckoutBase } from '../common/productMainCheckout';
import { BOOKING_STATUS, PROFILE_TYPE } from 'Constants/constants';
import Analytics from 'Utils/analytics';
import BookingUtils from 'Utils/bookingUtils';
import ProductUtils from 'Utils/productUtils';
import { validateBookingData } from 'Utils/validationUtils';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import ConciergeOnRequest from './conciergeOnRequest';
import ConciergeComment from '../common/conciergeComment';
import SeatsInfo from './seatsInfo';
import { notify } from 'Utils/notify';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import PaymentCardComponent from './paymentCardComponent';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import PromoCode from '../common/promoCode';
import BookingEditSection from '../common/bookingEditSection';
import CheckoutBookButton from './checkoutBookButton';
import ImageModal from './imageModal';
import PageLoader from '../core/common/pageLoader';
import BookingCardCheckoutContainer from 'Containers/desktop/bookingCardCheckout';
import CustomFieldsContainer from 'Containers/common/customFieldsContainer';

class SvgCheckout extends ProductMainCheckoutBase {
	onBookNowClick = () => {
		const { forceValidate } = this.state;
		if (forceValidate !== true) {
			this.setState({ forceValidate: true });
		}
		const { booking, paymentCard, onStageChange } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const { maxNumber } = this.getProcessedData();
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
			maxNumber,
		});
		if (bookingDataValidity.isValid) {
			this.makeBooking(onStageChange);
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
			onFetchBreakup,
			fetchUserDetails,
		} = this.props;
		const { id } = booking;
		this.setState({ isExitIntentPopupOpen: false });
		onFetchBreakup({ id, booking, pricing });
		if (!user) {
			fetchUserDetails({ cookies });
		}
		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
		Analytics.trackAddToCardForFBPixel(
			ProductUtils.getProductPropertiesForAnalytics(this.props.product),
		);
	}

	componentDidUpdate(prevProps) {
		const { booking } = this.props;
		const { selectionMap, groupSize } = booking;
		const { profileType } = this.getProcessedData();
		if (
			selectionMap !== prevProps.booking.get('selectionMap') ||
			groupSize !== prevProps.booking.get('groupSize')
		) {
			this.sendCheckoutAnalyticEvents(profileType);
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
		const bookingEditSectionProps = {
			title: slotDesc,
			subTitle: `${ticketDesc || ''} 
			${
				ticketDesc && scheduleInfo[0] !== undefined
					? scheduleInfo[0].toLowerCase() + scheduleInfo.slice(1)
					: scheduleInfo || ''
			}`.trim(),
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
			groupSize,
			minNumber,
			maxNumber,
			currency,
		};
		return {
			pricePayable,
			cashbackAmount,
			cashbackAmountAsString,
			personSelectionProps,
			profileType,
			bookingEditSectionProps,
			groupSelectionProps,
		};
	}

	getBookingStatus() {
		if (this.isBookingOnRequest()) {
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

	getNormalCheckoutSection(childrenProps) {
		const { forceValidate } = this.state;
		const {
			booking,
			product,
			onMonthChange,
			onPromoCodeInputChange,
			user,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onYearChange,
			onAddressChange,
			paymentCard,
			pricing,
			onSetPromoCode,
		} = this.props;
		const { pricePayable, profileType } = childrenProps;
		return (
			<div className='product-page-center'>
				{this.getPeopleSectionSection(childrenProps)}
				{this.comment ? <SeatsInfo seats={this.comment} /> : null}
				<CustomFieldsContainer
					forceValidate={forceValidate}
					profileType={profileType}
				/>
				<ConciergeComment />
				<PromoCode
					booking={booking}
					product={product}
					onSetPromoCode={onSetPromoCode}
					onPromoCodeApply={this.handlePromoCodeApply}
					onPromoCodeInputChange={onPromoCodeInputChange}
					user={user}
				/>
				{pricePayable > 0 ? (
					<PaymentCardComponent
						profileType={profileType}
						booking={booking}
						pricing={pricing}
						onMonthChange={onMonthChange}
						onCVVChange={onCVVChange}
						onCardHolderNameChange={onCardHolderNameChange}
						onCardNumberChange={onCardNumberChange}
						onYearChange={onYearChange}
						onAddressChange={onAddressChange}
						paymentCard={paymentCard}
						forceValidate={forceValidate}
					/>
				) : null}
				<div className='product-checkout-book-button-wrapper'>
					<CheckoutBookButton
						className='product-checkout-button'
						bookingStatus={this.getBookingStatus()}
						onBookNowClick={this.onBookNowClick}
						bookButtonLockStatus={this.getBookButtonLockStatus()}
					/>
				</div>
			</div>
		);
	}

	getConciergeOnRequestSection(childrenProps) {
		return (
			<div className='product-page-center'>
				{this.getPeopleSectionSection(childrenProps)}
				<ConciergeOnRequest />
			</div>
		);
	}

	getCheckoutSection(childrenProps) {
		if (this.isBookingOnRequest()) {
			return this.getConciergeOnRequestSection(childrenProps);
		}

		return this.getNormalCheckoutSection(childrenProps);
	}

	isBookingOnRequest = () => {
		const { pricing, booking, cookies } = this.props;
		return BookingUtils.isOnRequest(pricing, booking, cookies);
	};

	render() {
		const breakup = getBreakup(this.props.booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const childrenProps = this.getChildrenProps();
		const bookingStatus = this.getBookingStatus();
		return (
			<div className='product-booking-wrapper'>
				<div className='product-page-wrapper product-checkout-wrapper svg-checkout-wrapper'>
					<div className='product-page-pane-wrapper'>
						{this.getCheckoutSection(childrenProps)}
						<div className='product-page-right'>
							<BookingCardCheckoutContainer
								bookingStatus={bookingStatus}
								onEditClick={this.onEditClick}
								onBookNowClick={this.onBookNowClick}
								bookButtonLockStatus={this.getBookButtonLockStatus()}
							/>
						</div>
					</div>
				</div>
				<ImageModal
					{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
				/>
			</div>
		);
	}
}

export default withCookies(withRouter(SvgCheckout));
