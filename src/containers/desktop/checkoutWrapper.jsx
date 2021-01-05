import React from 'react';
import { POST_CHECKOUT_STAGES } from 'Constants/constants';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { bookingFlowPush, getConfirmationStage } from 'Utils/bookingFlowUtils';
import PropTypes from 'prop-types';
import PageLoader from 'Components/common/pageLoader';
import CheckoutScreen from './checkoutScreen';

class CheckoutWrapper extends React.Component {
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
		paymentGatewayCode: PropTypes.string,
		onAddressChange: PropTypes.func.isRequired,
	};

	componentDidMount() {
		this.triggerStageChange();
	}

	componentDidUpdate() {
		this.triggerStageChange();
	}

	onStageChange = () => {
		const { onStageChange, product, pricing } = this.props;
		const { id } = product;
		onStageChange({ id, stage: getConfirmationStage(pricing) });
	};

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

	hasStageChanged = booking => {
		const { stage } = booking;
		return POST_CHECKOUT_STAGES.includes(stage);
	};

	triggerStageChange = () => {
		const {
			product,
			booking,
			router: {
				query: { lang },
			},
		} = this.props;
		const { id } = product;
		const { stage, bookingResponse, instantCheckout } = booking;
		if (this.hasStageChanged(booking)) {
			const { secureId } = bookingResponse;
			bookingFlowPush({
				id,
				stage,
				lang,
				key: secureId,
				trackConversion: true,
				instantCheckout,
			});
		}
	};

	render() {
		const { booking } = this.props;

		if (!booking || this.hasStageChanged(booking)) {
			return <PageLoader />;
		}

		return (
			<>
				<CheckoutScreen
					{...this.props}
					onDateChange={this.onDateChange}
					onPeopleChange={this.onPeopleChange}
					onStageChange={this.onStageChange}
				/>
			</>
		);
	}
}

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(CheckoutWrapper),
);
