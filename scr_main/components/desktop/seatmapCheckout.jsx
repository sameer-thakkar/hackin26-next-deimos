import React from 'react';
import { withRouter } from 'react-router';
import { withCookies } from 'react-cookie';
import { SeatmapCheckout as SeatmapCheckoutBase } from '../common/seatmapCheckout';
import PaymentCardComponent from './paymentCardComponent';
import PromoCode from '../common/promoCode';
import SeatmapCardCheckoutContainer from 'Containers/desktop/seatmapCardCheckout';
import BookingEditSection from '../common/bookingEditSection';
import CheckoutBookButton from './checkoutBookButton';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import { validateBookingData } from 'Utils/validationUtils';
import CustomFieldsContainer from 'Containers/common/customFieldsContainer';
import SeatsInfo from './seatsInfo';
import { notify } from 'Utils/notify';
import ConciergeComment from '../common/conciergeComment';
import PageLoader from '../core/common/pageLoader';
import { strings } from 'Constants/strings';
import Logo from 'Containers/common/logo';

class SeatmapCheckout extends SeatmapCheckoutBase {
	onBookNowClick = () => {
		if (this.state.forceValidate !== true) {
			this.setState({ forceValidate: true });
		}
		const { booking, paymentCard, onStageChange } = this.props;
		const breakup = getBreakup(booking);
		const finalPrice = getPricePayable(breakup);
		const bookingDataValidity = validateBookingData({
			booking,
			paymentCard,
			finalPrice,
		});
		if (bookingDataValidity.isValid) {
			this.makeSeatmapBooking(onStageChange);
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
			onFetchSeatmapBreakup,
			fetchUserDetails,
		} = this.props;
		const { id } = booking;
		onFetchSeatmapBreakup({ id, booking, pricing });

		if (!user) {
			fetchUserDetails({ cookies });
		}
	}

	sendAnalyticEvents() {
		super.sendAnalyticEvents();
	}

	getBookingStatus() {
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

	getNormalCheckoutSection(childrenProps) {
		const { forceValidate } = this.state;
		const {
			booking,
			product,
			onMonthChange,
			onPromoCodeInputChange,
			onCVVChange,
			onCardHolderNameChange,
			onCardNumberChange,
			onYearChange,
			onAddressChange,
			paymentCard,
			pricing,
			onSetPromoCode,
		} = this.props;
		const { pricePayable } = childrenProps;
		return (
			<div className='product-page-center'>
				{this.comment ? <SeatsInfo seats={this.comment} /> : null}
				{/* !ConciergeUtils.isConcierge() ? <LoginAtCheckout
					user={this.props.user}
					buttonText={this.getButtonText(cashbackAmount, cashbackAmountAsString)}
				/> : null */}
				<CustomFieldsContainer
					forceValidate={forceValidate}
					isSeatMap={true}
				/>
				<ConciergeComment />
				<PromoCode
					booking={booking}
					product={product}
					onSetPromoCode={onSetPromoCode}
					onPromoCodeApply={this.handlePromoCodeApply}
					onPromoCodeInputChange={onPromoCodeInputChange}
				/>
				{pricePayable > 0 ? (
					<PaymentCardComponent
						booking={booking}
						pricing={pricing}
						isSeatMap={true}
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

	getCheckoutSection(childrenProps) {
		return this.getNormalCheckoutSection(childrenProps);
	}

	getButtonText = (cashbackAmount, cashbackAmountAsString) => {
		const cashbackString =
			cashbackAmount > 0
				? `${cashbackAmountAsString} cashback`
				: 'exclusive deals';
		return strings.formatString(
			strings.CNF_CASHBACK_SIGN_IN_AND_BOOK_FASTER,
			cashbackString,
		);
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
		} = this.getProcessedData();
		const bookingEditSectionProps = {
			title: `${slotDesc || ''} 
			${
				slotDesc && scheduleInfo[0] !== undefined
					? scheduleInfo[0].toLowerCase() + scheduleInfo.slice(1)
					: scheduleInfo || ''
			}`.trim(),
			subTitle: `Seats: ${ticketDesc}`,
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

	render() {
		const breakup = getBreakup(this.props.booking);
		if (!breakup) {
			return <PageLoader />;
		}
		const childrenProps = this.getChildrenProps();
		const bookingStatus = this.getBookingStatus();
		return (
			<div className='product-booking-wrapper'>
				<div className='booking-page-header'>
					<img
						className='product-image-top-banner'
						role='presentation'
						src={this.getProductImage()}
						alt='product-banner'
					/>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							<Logo clickUrl='/' />
							{this.getBookingEditSection(childrenProps)}
						</div>
					</div>
				</div>
				<div className='product-page-wrapper product-checkout-wrapper'>
					<div className='product-page-pane-wrapper'>
						{this.getCheckoutSection(childrenProps)}
						<div className='product-page-right'>
							<SeatmapCardCheckoutContainer
								bookingStatus={bookingStatus}
								onEditClick={this.onEditClick}
								onBookNowClick={this.onBookNowClick}
								bookButtonLockStatus={this.getBookButtonLockStatus()}
							/>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default withCookies(withRouter(SeatmapCheckout));
