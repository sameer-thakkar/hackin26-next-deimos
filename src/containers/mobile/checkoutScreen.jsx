import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import ProductMainCheckout from 'Components/mobile/productMainCheckout';
import PageLoader from 'Components/common/pageLoader';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_STATUS,
	FLAGS_IMAGE,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import PlatformUtils from 'Utils/platformUtils';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { getBreakupObject } from 'Utils/breakupUtils';
import { getIsApplied } from 'Utils/promoUtils';
import { read } from 'Utils/localStorageUtils';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			onPromoCodeInputChange: PropTypes.func,
			onPeopleChange: PropTypes.func,
			onStageChange: PropTypes.func,
			onFetchPricing: PropTypes.func,
			product: PropTypes.object,
			location: PropTypes.object,
			onUrgencyBannerRemove: PropTypes.func,
			onUrgencyBannerCouponApplied: PropTypes.func,
		};
		state = { autoApplied: false };

		componentDidMount() {
			const { id, pricing, onFetchPricing } = this.props;
			if (!pricing) {
				onFetchPricing(id);
			}
			// Note: This is to prefetch the flags png we use in checkout page
			const flagImg = new Image();
			flagImg.src = getImgixCompressedImageUrl(FLAGS_IMAGE);
		}

		beforeUnloadHandler = e => {
			(e || window.event).returnValue = strings.CP_CONFIRM_NAVIGATION;
			return strings.CP_CONFIRM_NAVIGATION; // Gecko + Webkit, Safari, Chrome etc.
		};

		getBookingStatus = booking => booking?.bookingResponse?.status;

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

		componentDidUpdate(prevProps) {
			const {
				booking,
				instantCheckout,
				router,
				onUrgencyBannerCouponApplied,
				onUrgencyBannerRemove,
			} = this.props;
			const { booking: prevBooking } = prevProps;
			const { stage, bookingResponse } = booking;
			const { couponCode } = router.query;
			const bookingStatus = this.getBookingStatus(booking);
			const prevBookingStatus = this.getBookingStatus(prevBooking);
			const hasBookingStatusChanged = prevBookingStatus !== bookingStatus;
			const urgencyBannerInfoFromStore = read('@UrgencyBanner');

			if (hasBookingStatusChanged) {
				if (bookingStatus === BOOKING_STATUS.PENDING)
					this.enableRouteChangeConfirmation();
				else this.disableRouteChangeConfirmation();
			}

			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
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
					stage,
					key: secureId,
					trackConversion: true,
					instantCheckout,
					couponCode,
				});
			}

			const { onSetPromoCode, onPromoCodeApply } = this.props;
			const { id } = booking;
			const breakup = getBreakupObject(booking);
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
			if (
				urgencyBannerCoupon &&
				urgencyBannerType === 'PROMO_AUTO' &&
				!this.state.autoApplied &&
				!location?.pathname.includes('/checkout/pax') &&
				breakup &&
				!isApplied
			) {
				this.setState({ autoApplied: true }, () => {
					onSetPromoCode(urgencyBannerInfoFromStore.c);
					onPromoCodeApply({ id, booking });
				});
				onUrgencyBannerCouponApplied(true);
			}
		}

		componentWillUnmount() {
			this.disableRouteChangeConfirmation();
		}

		onPeopleChange = people => {
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		onStageChange = () => {
			const { onStageChange, product } = this.props;
			const { id } = product;
			onStageChange({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onPeopleChange={this.onPeopleChange}
				onStageChange={this.onStageChange}
			/>
		);

		hasStageChanged = stage => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) return <PageLoader />;
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const OldCheckoutScreen = propsGetterWrapper(ProductMainCheckout);

export default OldCheckoutScreen;
