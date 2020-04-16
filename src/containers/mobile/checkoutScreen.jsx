import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductMainCheckout from 'Components/mobile/productMainCheckout';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import {
	BOOKING_FLOW_STAGE,
	CUSTOM_DIMENSIONS_KEYS,
	POST_CHECKOUT_STAGES,
	FLAGS_IMAGE,
} from 'Constants/constants';
import { getBreakup, getCurrency, getOriginalPrice } from 'Utils/breakupUtils';
import Gen from 'Utils/gen';
import ImageUtils from 'Utils/imageUtils';

import Analytics from 'Utils/analytics';
import withRedirectChecker from 'Hocs/withRedirectChecker';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			onPromoCodeInputChange: PropTypes.func.isRequired,
			onPeopleChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
			onFetchPricing: PropTypes.func.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
		};

		componentDidMount() {
			const { id, onFetchPricing } = this.props;
			onFetchPricing(id);
			// Note: This is to prefetch the flags png we use in checkout page
			const flagImg = new Image();
			flagImg.src = ImageUtils.getImgixCompressedImageUrl(FLAGS_IMAGE);
		}

		componentDidUpdate(prevProps) {
			const { booking } = this.props;
			const { stage, bookingResponse } = booking;
			const { booking: prevBooking } = prevProps;
			const breakup = getBreakup(booking);
			if (breakup && breakup !== getBreakup(prevBooking)) {
				const currency = getCurrency(breakup);
				const cartValue = Gen.formatPrice(
					getOriginalPrice(breakup),
					currency,
				);
				Analytics.sendVariableToDataLayer({
					name: CUSTOM_DIMENSIONS_KEYS.CART_VALUE,
					value: cartValue,
				});
			}
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				const nextUrl = getBookingFlowUrl({
					stage,
					key: secureId,
					trackConversion: true,
				});
				browserHistory.push(nextUrl);
			}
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
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(withRedirectChecker(PropsGetterComponent)),
	);
}

const oldCheckoutScreen = propsGetterWrapper(ProductMainCheckout);
const DeferredPageComp = loaderUntilDeferred(oldCheckoutScreen, PageLoader);
export default DeferredPageComp;
