import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import SeatmapCheckout from 'Components/desktop/seatmapCheckout';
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
			citiesMap: PropTypes.object.isRequired,
			currentCity: PropTypes.object,
			product: PropTypes.object,
			pricing: PropTypes.object,
			id: PropTypes.string.isRequired,
			location: PropTypes.object,
			booking: PropTypes.object,
			paymentCard: PropTypes.object,
			seatSVG: PropTypes.string,
			seatMap: PropTypes.object,
			user: PropTypes.object,
			fetchUserDetails: PropTypes.func.isRequired,
			onDateChange: PropTypes.func.isRequired,
			onTimeChange: PropTypes.func.isRequired,
			onSlotChange: PropTypes.func.isRequired,
			onPeopleChange: PropTypes.func.isRequired,
			onStageChange: PropTypes.func.isRequired,
			onUserDetailsChange: PropTypes.func.isRequired,
			onPromoCodeInputChange: PropTypes.func.isRequired,
			onPromoCodeApply: PropTypes.func.isRequired,
			onUserNameComplete: PropTypes.func.isRequired,
			onCardHolderNameChange: PropTypes.func.isRequired,
			onCardNumberChange: PropTypes.func.isRequired,
			onMonthChange: PropTypes.func.isRequired,
			onYearChange: PropTypes.func.isRequired,
			onCVVChange: PropTypes.func.isRequired,
			makeSeatmapBooking: PropTypes.func.isRequired,
			getOrderStatusConfirmation: PropTypes.func.isRequired,
			isFetchingOrderStatusConfirmation: PropTypes.bool,
			orderStatusConfirmation: PropTypes.object,
			paymentGateway: PropTypes.string,
			onAddressChange: PropTypes.func.isRequired,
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
			const { onDateChange, product } = this.props;
			const { id } = product;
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
			const {
				booking: { stage },
			} = this.props;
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
