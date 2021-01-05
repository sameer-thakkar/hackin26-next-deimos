import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import SeatmapCheckout from 'Components/mobile/seatmapCheckout';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import PageLoader from 'Components/common/pageLoader';
import { BOOKING_FLOW_STAGE, POST_CHECKOUT_STAGES } from 'Constants/constants';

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

		componentDidUpdate() {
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
			const { booking, instantCheckout } = this.props;
			const { stage, bookingResponse } = booking;
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				bookingFlowPush({
					stage,
					key: secureId,
					trackConversion: true,
					instantCheckout,
				});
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
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const SeatmapCheckoutScreen = propsGetterWrapper(SeatmapCheckout);

export default SeatmapCheckoutScreen;
