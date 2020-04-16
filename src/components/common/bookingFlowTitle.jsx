import React from 'react';
import PropTypes from 'prop-types';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const BookingFlowTitle = ({ title }) => (
	<div className='booking-flow-title'>
		<LSpan>{title}</LSpan>
	</div>
);

BookingFlowTitle.propTypes = {
	title: PropTypes.string.isRequired,
};

export default BookingFlowTitle;
