import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import PageLoader from 'Components/common/pageLoader';

import {
	bookingFlowPush,
	getCheckoutMetadataRequestObject,
	getConfirmationStage,
	getFlowType,
} from 'Utils/bookingFlowUtils';
import { getBreakupObject } from 'Utils/breakupUtils';
import { read } from 'Utils/localStorageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getIsApplied } from 'Utils/promoUtils';

import { POST_CHECKOUT_STAGES } from 'Constants/constants';

import CheckoutScreen from './checkoutScreen';

type Props = {
	citiesMap?: any;
	currentCity?: any;
	product?: any;
	pricing?: any;
	id?: string;
	location?: any;
	booking?: any;
	paymentCard?: any;
	seatSVG?: string;
	seatMap?: any;
	user?: any;
	fetchUserDetails?: (...args: any[]) => any;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	onSlotChange?: (...args: any[]) => any;
	onPeopleChange?: (...args: any[]) => any;
	onStageChange?: (...args: any[]) => any;
	onUserDetailsChange?: (...args: any[]) => any;
	onPromoCodeInputChange?: (...args: any[]) => any;
	onPromoCodeApply?: (...args: any[]) => any;
	onSetPromoCode?: (...args: any[]) => any;
	onUserNameComplete?: (...args: any[]) => any;
	onCardHolderNameChange?: (...args: any[]) => any;
	onCardNumberChange?: (...args: any[]) => any;
	onMonthChange?: (...args: any[]) => any;
	onYearChange?: (...args: any[]) => any;
	onCVVChange?: (...args: any[]) => any;
	makeSeatmapBooking?: (...args: any[]) => any;
	getOrderStatusConfirmation?: (...args: any[]) => any;
	isFetchingOrderStatusConfirmation?: boolean;
	orderStatusConfirmation?: any;
	paymentGateway?: string;
	onAddressChange: (...args: any[]) => any;
	onUrgencyBannerRemove?: (...args: any[]) => any;
	onUrgencyBannerCouponApplied?: (...args: any[]) => any;
};

type State = any;

class CheckoutWrapper extends React.Component<Props, State> {
	state = { autoApplied: false };

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
		const { pricing, booking, onFetchCheckoutMetadata } = this.props;
		this.triggerStageChange();
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate() {
		this.triggerStageChange();
		const {
			booking,
			onSetPromoCode,
			onPromoCodeApply,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			onUrgencyBannerCouponApplied,
		} = this.props;
		const { id } = booking;
		const breakup = getBreakupObject(booking);
		const { couponCode } = router.query;
		const isApplied = getIsApplied(booking);
		const urgencyBannerInfoFromStore = read('@UrgencyBanner');

		if (couponCode && !this.state.autoApplied && breakup && !isApplied) {
			this.setState({ autoApplied: true }, () => {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onSetPromoCode(couponCode);
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onPromoCodeApply({ id, booking });
			});
		}

		const { type: urgencyBannerType, c: urgencyBannerCoupon } =
			urgencyBannerInfoFromStore ?? {};
		if (
			urgencyBannerCoupon &&
			urgencyBannerType === 'PROMO_AUTO' &&
			!this.state.autoApplied &&
			breakup &&
			!isApplied
		) {
			this.setState({ autoApplied: true }, () => {
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onSetPromoCode(urgencyBannerInfoFromStore.c);
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onPromoCodeApply({ id, booking });
			});
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onUrgencyBannerCouponApplied(true);
		}
	}

	onStageChange = () => {
		const { onStageChange, product, pricing } = this.props;
		const { id } = product;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onStageChange({ id, stage: getConfirmationStage(pricing) });
	};

	onDateChange = (date: any) => {
		const { onDateChange, product } = this.props;
		const { id } = product;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateChange({ id, date });
	};

	onPeopleChange = (people: any) => {
		const { onPeopleChange, product, pricing } = this.props;
		const { id } = product;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPeopleChange({ id, pricing, people });
	};

	hasStageChanged = (booking: any) => {
		const { stage } = booking;
		return POST_CHECKOUT_STAGES.includes(stage);
	};

	triggerStageChange = () => {
		const {
			product,
			booking,
			onUrgencyBannerRemove,
			onUrgencyBannerCouponApplied,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router: {
				query: { lang, couponCode },
			},
		} = this.props;
		const { id } = product;
		const { stage, bookingResponse, instantCheckout } = booking;
		const urgencyBannerInfoFromStore = read('@UrgencyBanner');
		if (this.hasStageChanged(booking)) {
			/**
			 * Checking if the applied coupon code is the urgencyBanner coupon code
			 * If yes, dispatch an action to remove it from localStorage before moving to confirmation page
			 */
			if (
				urgencyBannerInfoFromStore?.c &&
				booking.promoObject.appliedPromoCode ===
					urgencyBannerInfoFromStore?.c
			) {
				//remove the biLink banner from localStorage
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onUrgencyBannerRemove(true);
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onUrgencyBannerCouponApplied(false);
			}

			const { secureId } = bookingResponse;
			bookingFlowPush({
				id,
				stage,
				lang,
				key: secureId,
				trackConversion: true,
				instantCheckout,
				couponCode,
			});
		}
	};

	render() {
		const { booking, pricing, product } = this.props;

		if (!booking || this.hasStageChanged(booking)) {
			return <PageLoader />;
		}
		const flowType = getFlowType(pricing, product);
		return (
			<>
				<CheckoutScreen
					{...this.props}
					// @ts-expect-error TS(2769): No overload matches this call.
					onDateChange={this.onDateChange}
					onPeopleChange={this.onPeopleChange}
					onStageChange={this.onStageChange}
					flowType={flowType}
				/>
			</>
		);
	}
}

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CheckoutWrapper),
);
