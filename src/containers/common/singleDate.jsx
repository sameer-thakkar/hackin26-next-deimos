import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import StateUtils from 'Utils/stateUtils';
import { setBookingDate, setBookingTime } from 'Actions/booking';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class SingleDateElem extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const { inventory, booking, onDateChange, onTimeChange } = this.props;
		if (inventory) {
			const { startDate, startTime } = inventory;
			const { id } = booking;
			onDateChange({ id, date: startDate });
			onTimeChange({ id, time: startTime });
		}
	}

	getDateTimeText() {
		const {
			inventory: { startDate, startTime },
		} = this.props;
		const dateTime = moment(`${startDate} ${startTime}`);
		return this.isSingleTimeProduct()
			? dateTime.format('ddd, MMM D YYYY, h:mm A')
			: dateTime.format('ddd, MMM D YYYY');
	}

	isSingleTimeProduct = () => this.props.inventoryStructure.includes('ST');

	render() {
		if (!this.props.inventory) {
			return (
				<div className='single-date-container p-lr-20'>
					<LSpan className='date-time'>{strings.NOT_AVAILABLE}</LSpan>
				</div>
			);
		}
		return (
			<div className='single-date-container p-lr-20'>
				<span className='date-time'>{this.getDateTimeText()}</span>
				<span className='helper-text'>
					This event is available only on this date
					{this.isSingleTimeProduct() ? ' and time.' : '.'}
				</span>
			</div>
		);
	}
}
const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.id),
	inventory: StateUtils.getInventory(state, ownProps.id),
	booking: StateUtils.getBooking(state, ownProps.id),
	inventoryStructure: StateUtils.getInventoryStructure(state, ownProps.id),
});

const mapDispatchToProps = dispatch => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
	onTimeChange({ id, time }) {
		dispatch(setBookingTime({ id, time }));
	},
});

const SingleDate = connect(
	mapStateToProps,
	mapDispatchToProps,
)(SingleDateElem);

export default SingleDate;
