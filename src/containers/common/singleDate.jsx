import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import {
	getInventory,
	getInventoryStructure,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import { setBookingDate } from 'Actions/booking';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import { isSingleTimeProduct } from 'Utils/bookingFlowUtils';

const SingleDateSection = ({
	id,
	inventory,
	inventoryStructure,
	changeDate,
	isDigitalExperienceCity,
}) => {
	React.useEffect(() => {
		if (inventory) {
			const { startDate } = inventory;
			changeDate({ id, date: startDate });
		}
	}, [id, inventory, changeDate]);

	if (!inventory) {
		return (
			<div className='single-date-container p-lr-20'>
				<LSpan className='date-time'>{strings.NOT_AVAILABLE}</LSpan>
			</div>
		);
	}

	const { startDate, startTime } = inventory;
	const dateTime = moment(`${startDate} ${startTime}`);
	const timezone = isDigitalExperienceCity ? getLocalTimezoneSuffix() : '';
	const isSingleTime = isSingleTimeProduct(inventoryStructure);
	const dateTimeString = isSingleTime
		? dateTime.format(`ddd, D MMM YYYY, h:mm A [${timezone}]`)
		: dateTime.format('ddd, D MMM YYYY');

	return (
		<div className='single-date-container p-lr-20'>
			<span className='date-time'>{dateTimeString}</span>
			<span className='helper-text'>
				{isSingleTime
					? strings.AVAILABLE_ONLY_ON_DATE_TIME
					: strings.AVAILABLE_ONLY_ON_DATE}
			</span>
		</div>
	);
};

SingleDateSection.propTypes = {
	id: PropTypes.string.isRequired,
	inventoryStructure: PropTypes.string.isRequired,
	inventory: PropTypes.object,
	isDigitalExperienceCity: PropTypes.bool.isRequired,
	changeDate: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	inventory: getInventory(state, ownProps.id),
	inventoryStructure: getInventoryStructure(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
});

const mapDispatchToProps = {
	changeDate: setBookingDate,
};

const SingleDate = connect(
	mapStateToProps,
	mapDispatchToProps,
)(SingleDateSection);

export default SingleDate;
