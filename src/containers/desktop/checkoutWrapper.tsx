import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { BrandLoader } from 'Components/common/brandLoader';
import { useFetchAndUpdateBreakupStore } from 'Components/common/paymentFields/hooks/useFetchAndUpdateBreakupStore';
import type { TPaymentCard } from 'Components/common/paymentFields/interface';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import {
	bookingFlowPush,
	getCheckoutMetadataRequestObject,
} from 'Utils/bookingFlowUtils';
import { read } from 'Utils/localStorageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getIsApplied } from 'Utils/promoUtils';

import { BOOKING_FLOW_STAGE, POST_CHECKOUT_STAGES } from 'Constants/constants';

import CheckoutScreen from './checkoutScreen';

type Props = {
	citiesMap?: any;
	currentCity?: any;
	product?: any;
	pricing?: any;
	id?: string;
	location?: any;
	booking?: any;
	breakup?: any;
	paymentCard?: TPaymentCard;
	seatSVG?: string;
	seatMap?: any;
	user?: any;
	isCardCurrencyChargeEnabled: boolean;
	fetchUserDetails: (...args: any[]) => any;
	onDateChange: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	onPeopleChange: (...args: any[]) => any;
	onStageChange: (...args: any[]) => any;
	onUserDetailsChange: (...args: any[]) => any;
	onPromoCodeInputChange: (...args: any[]) => any;
	onPromoCodeApply: (...args: any[]) => any;
	onSetPromoCode: (...args: any[]) => any;
	onUserNameComplete: (...args: any[]) => any;
	onCardHolderNameChange: (...args: any[]) => any;
	onCardNumberChange: (...args: any[]) => any;
	onCardBinChange: (cardBin: string) => void;
	onMonthChange: (...args: any[]) => any;
	onYearChange: (...args: any[]) => any;
	onCVVChange: (...args: any[]) => any;
	onAddressChange: (...args: any[]) => any;
	onUrgencyBannerRemove: (...args: any[]) => any;
	onUrgencyBannerCouponApplied: (...args: any[]) => any;
	fetchAndUpdateBreakupStore: () => Promise<void>;
	isFetchingBreakup?: boolean;
};

type State = any;

class CheckoutWrapper extends React.Component<Props, State> {
	state = { autoApplied: false, isHOCOSuccessPopupShown: false };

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
			booking = {},
			breakup,
			onSetPromoCode,
			onPromoCodeApply,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			onUrgencyBannerCouponApplied,
		} = this.props;
		const { id } = booking;
		const { couponCode } = router.query;
		const isApplied = getIsApplied(booking);
		const urgencyBannerInfoFromStore = read('@UrgencyBanner');

		if (couponCode && !this.state.autoApplied && breakup && !isApplied) {
			this.setState({ autoApplied: true }, () => {
				onSetPromoCode(couponCode);
				onPromoCodeApply({ id, booking });
			});
		}

		const { type: urgencyBannerType, c: urgencyBannerCoupon } =
			urgencyBannerInfoFromStore ?? {};

		if (
			urgencyBannerCoupon &&
			urgencyBannerType === 'PROMO_AUTO' &&
			breakup
		) {
			if (!this.state.autoApplied && !isApplied) {
				this.setState({ autoApplied: true }, () => {
					onSetPromoCode(urgencyBannerInfoFromStore.c);
					onPromoCodeApply({ id, booking });
				});
			} else if (!this.state.isHOCOSuccessPopupShown && isApplied) {
				this.setState({ isHOCOSuccessPopupShown: true }, () => {
					onUrgencyBannerCouponApplied(true);
				});
			}
		}
	}

	onStageChange = () => {
		const { onStageChange, product } = this.props;
		const { id } = product;
		onStageChange({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
	};

	onDateChange = (date: any) => {
		const { onDateChange, product } = this.props;
		const { id } = product;
		onDateChange({ id, date });
	};

	onPeopleChange = (people: any) => {
		const { onPeopleChange, product, pricing } = this.props;
		const { id } = product;
		onPeopleChange({ id, pricing, people });
	};

	hasStageChanged = (booking: any = {}) => {
		const { stage } = booking;
		return POST_CHECKOUT_STAGES.includes(stage);
	};

	onCardBinChange = (cardBin: string) => {
		const { onCardBinChange, fetchAndUpdateBreakupStore } = this.props;
		onCardBinChange(cardBin);
		fetchAndUpdateBreakupStore();
	};

	triggerStageChange = () => {
		const {
			product = {},
			booking = {},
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
				onUrgencyBannerRemove(true);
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
		const { booking, isCardCurrencyChargeEnabled } = this.props;

		if (!booking || this.hasStageChanged(booking)) {
			return <BrandLoader isLoading />;
		}

		return (
			<>
				<CheckoutScreen
					{...this.props}
					// @ts-expect-error TS(2769): No overload matches this call.
					onDateChange={this.onDateChange}
					onPeopleChange={this.onPeopleChange}
					onStageChange={this.onStageChange}
					onCardBinChange={this.onCardBinChange}
					isCardCurrencyChargeEnabled={isCardCurrencyChargeEnabled}
				/>
			</>
		);
	}
}

const CheckoutWrapperWithRouter = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CheckoutWrapper),
);

const FunctionalCheckoutWrapper = (props: any) => {
	const { isReserveNowPayLaterFlowEnabled } = useRnpl(true);
	const { selectedTourId } = useBookingState();
	const { fetchAndUpdateBreakupStore } = useFetchAndUpdateBreakupStore();
	const { isCardCurrencyChargeExperimentTreatment } = useCardCurrencyCharge({
		skipExperimentTracking: true,
	});

	return (
		<CheckoutWrapperWithRouter
			{...props}
			isCancellableTourId={isReserveNowPayLaterFlowEnabled(
				selectedTourId,
			)}
			fetchAndUpdateBreakupStore={fetchAndUpdateBreakupStore}
			isCardCurrencyChargeEnabled={
				isCardCurrencyChargeExperimentTreatment
			}
		/>
	);
};

export default FunctionalCheckoutWrapper;
