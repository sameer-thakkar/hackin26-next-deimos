import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { BrandLoader } from 'Components/common/brandLoader';
import { useFetchAndUpdateBreakupStore } from 'Components/common/paymentFields/hooks/useFetchAndUpdateBreakupStore';
import type { TPaymentCard } from 'Components/common/paymentFields/interface';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useCardCurrencyCharge } from 'Components/desktop/bookingItineraryCard/hooks/useCardCurrencyCharge';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { getCheckoutMetadataRequestObject } from 'Utils/bookingFlowUtils';
import { read } from 'Utils/localStorageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getIsApplied } from 'Utils/promoUtils';

import type { TPaymentMethod } from 'Constants/constants';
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
	onPaymentStageChange: (...args: any[]) => any;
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
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});

		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate() {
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
	const [paymentMethod, setPaymentMethod] = useState<
		TPaymentMethod | undefined
	>(undefined);
	const [forceValidate, setForceValidate] = useState(false);
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();
	const [userSubscribed, setUserSubscribed] = useState(true);

	const {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest,
		setLivePricingState,
		performLivePriceCheck,
		onLivePriceModalClose,
		livePricingState,
	} = useInvokeBookingRequest({
		paymentMethod,
		setForceValidate,
		savedCardDetails,
		whatsappOptIn: userSubscribed,
	});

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
			validateBookingRequest={validateBookingRequest}
			initiateBooking={initiateBookingRequest}
			onPaymentStageChange={onStageChange}
			getBookingRequest={getBookingRequest}
			forceValidate={forceValidate}
			setForceValidate={setForceValidate}
			paymentMethod={paymentMethod}
			setPaymentMethod={setPaymentMethod}
			savedCardDetails={savedCardDetails}
			setSavedCardDetails={setSavedCardDetails}
			userSubscribed={userSubscribed}
			setUserSubscribed={setUserSubscribed}
			livePricingReady={livePricingState.livePricingReady}
			showLivePricePopup={livePricingState.showLivePricePopup}
			livePriceCheckInProgress={livePricingState.livePriceCheckInProgress}
			setLivePricingState={setLivePricingState}
			performLivePriceCheck={performLivePriceCheck}
			onLivePriceModalClose={onLivePriceModalClose}
			fetchAndUpdateBreakupStore={fetchAndUpdateBreakupStore}
			isCardCurrencyChargeEnabled={
				isCardCurrencyChargeExperimentTreatment
			}
		/>
	);
};

export default FunctionalCheckoutWrapper;
