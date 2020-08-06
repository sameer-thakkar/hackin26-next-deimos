import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import StateUtils from 'Utils/stateUtils';
import { setBookingDate } from 'Actions/booking';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import DateUtils from 'Utils/dateUtils';

class SingleDateElem extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		onDateChange: PropTypes.func.isRequired,
		inventory: PropTypes.object,
		isDigitalExperienceCity: PropTypes.bool.isRequired,
	};

	componentDidMount() {
		const { inventory, booking, onDateChange } = this.props;
		if (inventory) {
			const { startDate } = inventory;
			const { id } = booking;
			onDateChange({ id, date: startDate });
		}
	}

	getDateTimeText() {
		const {
			inventory: { startDate, startTime },
			isDigitalExperienceCity,
		} = this.props;
		const dateTime = moment(`${startDate} ${startTime}`);
		const timezone = isDigitalExperienceCity
			? DateUtils.getLocalTimezoneSuffix()
			: '';
		return this.isSingleTimeProduct()
			? dateTime.format('ddd, D MMM YYYY, h:mm A [${timezone}]')
			: dateTime.format('ddd, D MMM YYYY');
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
	isDigitalExperienceCity: StateUtils.isDigitalExperienceCity(state),
});

const mapDispatchToProps = (dispatch) => ({
	onDateChange({ id, date }) {
		dispatch(setBookingDate({ id, date }));
	},
});

const SingleDate = connect(mapStateToProps, mapDispatchToProps)(SingleDateElem);

export default SingleDate;
