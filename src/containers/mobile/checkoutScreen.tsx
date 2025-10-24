import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { BrandLoader } from 'Components/common/brandLoader';
import { useFetchAndUpdateBreakupStore } from 'Components/common/paymentFields/hooks/useFetchAndUpdateBreakupStore';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import ProductMainCheckout from 'Components/mobile/productMainCheckout';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';
import { read } from 'Utils/localStorageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import PlatformUtils from 'Utils/platformUtils';
import { getIsApplied } from 'Utils/promoUtils';

import type { TPaymentMethod } from 'Constants/constants';
import {
	BOOKING_STATUS,
	FLAGS_IMAGE,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

function propsGetterWrapper(WrappedComponent: any) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			onPromoCodeInputChange: PropTypes.func,
			onPeopleChange: PropTypes.func,
			onPaymentStageChange: PropTypes.func,
			onFetchPricing: PropTypes.func,
			product: PropTypes.object,
			location: PropTypes.object,
			onUrgencyBannerRemove: PropTypes.func,
			onUrgencyBannerCouponApplied: PropTypes.func,
			campaignDetails: PropTypes.object,
			isCancellableTourId: PropTypes.bool,
			fetchAndUpdateBreakupStore: PropTypes.func,
		};
		state = { autoApplied: false, isHOCOSuccessPopupShown: false };

		componentDidMount() {
			// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<{}>... Remove this comment to see the full error message
			const { id, pricing, booking, onFetchPricing } = this.props;
			if (!pricing) {
				onFetchPricing(id);
			}
			// Note: This is to prefetch the flags png we use in checkout page
			const flagImg = new Image();
			flagImg.src = getImgixCompressedImageUrl(FLAGS_IMAGE);
			sessionStorage.setItem('fromCheckout', 'true');
		}

		beforeUnloadHandler = (e: any) => {
			const { booking } = this.props as any;
			// Skip confirmation in case of payment's redirect
			if (!booking?.bookingResponse?.status) {
				(e || window.event).returnValue = strings.CP_CONFIRM_NAVIGATION;
				return strings.CP_CONFIRM_NAVIGATION; // Gecko + Webkit, Safari, Chrome etc.
			}
		};

		getBookingStatus = (booking: any) => booking?.bookingResponse?.status;

		disableRouteChangeConfirmation = () => {
			if (!PlatformUtils.isSafari(navigator?.userAgent)) {
				window.removeEventListener(
					'beforeunload',
					this.beforeUnloadHandler,
				);
			}
		};

		enableRouteChangeConfirmation = () => {
			if (!PlatformUtils.isSafari(navigator?.userAgent)) {
				window.addEventListener(
					'beforeunload',
					this.beforeUnloadHandler,
				);
			}
		};

		componentDidUpdate(prevProps: any) {
			const {
				// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
				booking,
				// @ts-expect-error TS(2339): Property 'breakup' does not exist on type 'Readonl... Remove this comment to see the full error message
				breakup,
				// @ts-expect-error TS(2339): Property 'instantCheckout' does not exist on type ... Remove this comment to see the full error message
				instantCheckout,
				// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
				router,
				// @ts-expect-error TS(2339): Property 'onUrgencyBannerCouponApplied' does not e... Remove this comment to see the full error message
				onUrgencyBannerCouponApplied,
				// @ts-expect-error TS(2339): Property 'onUrgencyBannerRemove' does not exist on... Remove this comment to see the full error message
				onUrgencyBannerRemove,
			} = this.props;
			const { booking: prevBooking } = prevProps;

			const { stage, bookingResponse } = booking;
			const { couponCode } = router.query;
			const bookingStatus = this.getBookingStatus(booking);
			const prevBookingStatus = this.getBookingStatus(prevBooking);
			const hasBookingStatusChanged = prevBookingStatus !== bookingStatus;
			const urgencyBannerInfoFromStore = read('@UrgencyBanner');

			const prevStage = prevProps?.booking?.stage;

			if (hasBookingStatusChanged) {
				if (bookingStatus === BOOKING_STATUS.PENDING)
					this.enableRouteChangeConfirmation();
				else this.disableRouteChangeConfirmation();
			}

			if (stage !== prevStage && this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;

				// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<{}>... Remove this comment to see the full error message
				const { id } = this.props;
				if (
					urgencyBannerInfoFromStore?.c &&
					booking.promoObject.appliedPromoCode ===
						urgencyBannerInfoFromStore?.c
				) {
					//remove the biLink banner from localStorage
					onUrgencyBannerRemove(true);
					onUrgencyBannerCouponApplied(false);
				}

				this.disableRouteChangeConfirmation();

				bookingFlowPush({
					id,
					stage,
					key: secureId,
					trackConversion: true,
					instantCheckout,
					couponCode,
					includeIdInRoute: true,
				});
			}

			// @ts-expect-error TS(2339): Property 'onSetPromoCode' does not exist on type '... Remove this comment to see the full error message
			const { onSetPromoCode, onPromoCodeApply } = this.props;
			const { id } = booking;
			const isApplied = getIsApplied(booking);

			if (
				couponCode &&
				!this.state.autoApplied &&
				breakup &&
				!isApplied
			) {
				this.setState({ autoApplied: true }, () => {
					onSetPromoCode(couponCode);
					onPromoCodeApply({ id, booking });
				});
			}

			const { type: urgencyBannerType, c: urgencyBannerCoupon } =
				urgencyBannerInfoFromStore ?? {};
			const { autoApplied, isHOCOSuccessPopupShown } = this.state;

			if (
				urgencyBannerCoupon &&
				urgencyBannerType === 'PROMO_AUTO' &&
				!location?.pathname.includes('/checkout/pax') &&
				breakup
			) {
				if (!autoApplied && !isApplied) {
					this.setState({ autoApplied: true }, () => {
						onSetPromoCode(urgencyBannerInfoFromStore.c);
						onPromoCodeApply({ id, booking });
					});
				} else if (!isHOCOSuccessPopupShown && isApplied) {
					this.setState({ isHOCOSuccessPopupShown: true }, () => {
						onUrgencyBannerCouponApplied(true);
					});
				}
			}
		}

		componentWillUnmount() {
			this.disableRouteChangeConfirmation();
		}

		onPeopleChange = (people: any) => {
			// @ts-expect-error TS(2339): Property 'onPeopleChange' does not exist on type '... Remove this comment to see the full error message
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};
		onCardBinChange = (cardBin: any) => {
			// @ts-expect-error TS(2339): Property 'fetchAndUpdateBreakupStore' does not exist on type 'Readonly<{}>... Remove this comment to see the full error message
			const { fetchAndUpdateBreakupStore, onCardBinChange } = this.props;
			onCardBinChange(cardBin);
			fetchAndUpdateBreakupStore(cardBin);
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onPeopleChange={this.onPeopleChange}
				onCardBinChange={this.onCardBinChange}
			/>
		);

		hasStageChanged = (stage: any) => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) return <BrandLoader isLoading />;
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const OldCheckoutScreen = propsGetterWrapper(ProductMainCheckout);

const FunctionalOldCheckoutScreen = (props: any) => {
	const { isReserveNowPayLaterFlowEnabled } = useRnpl(true);
	const { selectedTourId } = useBookingState();
	const { fetchAndUpdateBreakupStore } = useFetchAndUpdateBreakupStore();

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
		shouldSkipStageChange: true,
	});

	return (
		<OldCheckoutScreen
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
		/>
	);
};

export default FunctionalOldCheckoutScreen;
