import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import SeatmapUtils from 'Utils/seatmapUtils';
import StateUtils from 'Utils/stateUtils';

class BookingSummarySeatmapElements extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
	};
	getProductName = () => this.props.product.get('name');
	getSlotDesc = () =>
		SeatmapUtils.getSlotDescription(this.props.booking, this.props.pricing);
	getTicketDesc = () =>
		SeatmapUtils.getTicketDescription(
			this.props.booking,
			this.props.pricing,
		);
	render() {
		return (
			<div className='booking-summary-wrapper'>
				<div className='product-name'>
					<span>{this.getProductName()}</span>
				</div>
				<div className='ticket-desc'>
					<span>{this.getSlotDesc()}</span>
				</div>
				<div className='ticket-desc'>
					<span>Seats: {this.getTicketDesc()}</span>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.params.id),
	pricing: StateUtils.getPricing(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
});

const BookingSummarySeatmap = withRouter(
	connect(mapStateToProps)(BookingSummarySeatmapElements),
);

export default BookingSummarySeatmap;
