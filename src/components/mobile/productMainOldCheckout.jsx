import React from 'react';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
import EnvUtils from 'Utils/envUtils';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import CustomFieldsContainer from 'Containers/common/customFieldsContainer';
import PromoCode from 'Components/common/promoCode';
import { PROFILE_TYPE } from 'Constants/constants';
import * as ValidationUtils from 'Utils/validationUtils';
import { ProductMainCheckout as ProductMainCheckoutBase } from 'Components/common/productMainCheckout';
import BookingCardCheckoutContainer from 'Containers/mobile/bookingCardCheckout';
import { notify } from 'Utils/notify';
import { scrollTo } from 'Utils/scrollUtils';
import ProductFooterButton from './productFooterButton';
import BookingSummary from './bookingSummary';
import CancellationBadge from './cancellationBadge';
import WhyHeadoutStrip from './whyHeadoutStrip';
import CashbackEligible from './cashbackEligible';
import ConciergeComment from 'Components/common/conciergeComment';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { showCashbackInfoSection } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/core/common/conditional';

if (!EnvUtils.isServer()) {
	require('Less/mobile/product-main-checkout.less');
	require('Less/mobile/product-checkout-page.less');
}

class ProductMainOldCheckout extends ProductMainCheckoutBase {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		onUserDetailsChange: PropTypes.func.isRequired,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		makeBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		fetchUserDetails: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};
	state = {
		forceValidate: false,
		showPaymentScreen: false,
		showPaymentCard: false,
	};

	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticEvents();
		const { user, cookies, fetchUserDetails } = this.props;
		if (!user) {
			fetchUserDetails({ cookies });
		}
	}

	componentDidUpdate(prevProps) {
		const { booking } = this.props;
		const { selectionMap, groupSize } = booking;
		const { profileType } = this.getProcessedData();
		const { showPaymentScreen, showPaymentCard } = this.state;
		if (showPaymentScreen && showPaymentCard) {
			this.setState({
				showPaymentScreen: false,
				showPaymentCard: false,
			});
		}
		if (
			selectionMap !== prevProps.booking.get('selectionMap') ||
			groupSize !== prevProps.booking.get('groupSize')
		) {
			this.sendCheckoutAnalyticEvents(profileType);
		}
		this.checkAndEnableAbandonmentTracker(this.props);
	}

	onContinuePayClick = () => {
		const { booking, onStageChange } = this.props;
		const bookingDetailsValidity = ValidationUtils.validateBookingDetails(
			booking,
		);
		if (bookingDetailsValidity.isValid) {
			onStageChange();
		} else {
			notify.show(bookingDetailsValidity.error, 'error', 3000);
		}
	};

	getChildrenProps() {
		const {
			finalProfilePersons,
			finalProfileGroups,
			selectionMap,
			groupSize,
			currency,
			pricePayableAsString,
			profileType,
			minNumber,
			maxNumber,
			originalProfilePersons,
			originalProfileGroups,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getProcessedData();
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
			pricePayableAsString,
			personSelectionProps,
			profileType,
			groupSelectionProps,
			cashbackAmount,
			cashbackAmountAsString,
		};
	}

	getCheckoutScreen() {
		const {
			personSelectionProps,
			profileType,
			groupSelectionProps,
			cashbackAmount,
			cashbackAmountAsString,
		} = this.getChildrenProps();
		const {
			product,
			booking,
			user,
			cookies,
			host,
			onPromoCodeInputChange,
			pricing,
			onSetPromoCode,
		} = this.props;
		const { forceValidate } = this.state;
		const { id } = product;
		return (
			<div className='product-page-wrapper product-checkout-wrapper'>
				<div className='product-page-center'>
					<BookingSummary />
					<div className='guest-details-header sub-header'>
						<LSpan>{strings.CP_GUEST_DETAILS}</LSpan>
					</div>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection
							booking={booking}
							pricing={pricing}
							tourGroupId={id}
							onPersonSelectionChange={
								this.onPersonSelectionChange
							}
							{...personSelectionProps}
						/>
					) : (
						<GroupSelection
							booking={booking}
							pricing={pricing}
							onGroupSizeChange={this.onGroupSizeChange}
							{...groupSelectionProps}
						/>
					)}
					<BookingCardCheckoutContainer />
					<Conditional
						if={
							cashbackAmountAsString &&
							cashbackAmount > 0 &&
							showCashbackInfoSection(cookies, host)
						}
					>
						<CashbackEligible
							user={user}
							cashbackAsString={cashbackAmountAsString}
						/>
					</Conditional>
					<PromoCode
						booking={booking}
						product={product}
						onSetPromoCode={onSetPromoCode}
						onPromoCodeApply={this.handlePromoCodeApply}
						onPromoCodeInputChange={onPromoCodeInputChange}
					/>
					<div className='details-wrapper'>
						<CustomFieldsContainer
							profileType={profileType}
							forceValidate={forceValidate}
						/>
						<ConciergeComment />
					</div>
					<ProductFooterButton
						text={strings.CP_CTA}
						onClick={() => scrollTo(this.onContinuePayClick)}
					/>
					<CancellationBadge product={product} />
					<WhyHeadoutStrip placement='bookingFlow' host={host} />
				</div>
			</div>
		);
	}

	render() {
		const {
			booking: { selectedTourId },
		} = this.props;
		const { showPaymentScreen } = this.state;
		/* On back press, select screen in mobile removes the selectedTourId and this component fails while trying to re render */
		if (!selectedTourId) return null;
		return <div key={showPaymentScreen}>{this.getCheckoutScreen()}</div>;
	}
}

export default withCookies(withRouter(ProductMainOldCheckout));
