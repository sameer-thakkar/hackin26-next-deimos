import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import SeatmapCheckout from 'Components/mobile/seatmapCheckout';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import {
	BOOKING_FLOW_STAGE,
	CUSTOM_DIMENSIONS_KEYS,
	POST_CHECKOUT_STAGES,
} from 'Constants/constants';
import { getBreakup, getCurrency, getOriginalPrice } from 'Utils/breakupUtils';
import Gen from 'Utils/gen';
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
			onDateChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
			user: PropTypes.object,
			onUserNameComplete: PropTypes.func.isRequired,
			onPromoCodeApply: PropTypes.func.isRequired,
			onUserDetailsChange: PropTypes.func.isRequired,
			currentCity: PropTypes.string,
			makeSeatmapBooking: PropTypes.func.isRequired,
			paymentGateway: PropTypes.string,
			seatMap: PropTypes.object,
			paymentCard: PropTypes.object.isRequired,
		};

		componentDidMount() {
			this.triggerStageChange();
		}

		componentDidUpdate(prevProps) {
			const { booking } = this.props;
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
			this.triggerStageChange();
		}

		onDateChange = date => {
			const {
				onDateChange,
				product: { id },
			} = this.props;
			onDateChange({ id, date });
		};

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
				onDateChange={this.onDateChange}
				onPeopleChange={this.onPeopleChange}
				onStageChange={this.onStageChange}
			/>
		);

		triggerStageChange = () => {
			const { product, booking } = this.props;
			const { id } = product;
			const { stage, bookingResponse } = booking;
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				const nextUrl = getBookingFlowUrl({
					productId: id,
					stage,
					key: secureId,
				});
				browserHistory.push(nextUrl);
			}
		};

		hasStageChanged = stage => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) {
				return <PageLoader />;
			}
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

const seatmapCheckoutScreen = propsGetterWrapper(SeatmapCheckout);
const DeferredPageComp = loaderUntilDeferred(seatmapCheckoutScreen, PageLoader);
export default DeferredPageComp;
