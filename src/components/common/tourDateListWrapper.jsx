import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import HorizontalTourDateList from 'Containers/common/horizontalTourDateList';
import SingleTourDate from 'Containers/common/singleTourDate';

import { trackEvent } from 'Utils/analytics';
import { getCalendarInventories } from 'Utils/stateUtils';

const TourDateListWrapper = ({ id, tourId, pricing, inventoryData }) => {
	const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
	const { sortedInventoryDates } = inventoryData;

	const toggleCalendar = () => {
		setIsCalendarOpen(state => !state);
	};

	return (
		<div className='date-list-wrapper'>
			{sortedInventoryDates?.length > 1 ? (
				<HorizontalTourDateList
					id={id}
					tourId={tourId}
					onClickMoreDates={() => {
						toggleCalendar();
						trackEvent({
							eventName: 'More Dates Button Clicked',
						});
					}}
					isCalendarOpen={isCalendarOpen}
					onClose={() => toggleCalendar()}
				/>
			) : (
				<SingleTourDate id={id} tourId={tourId} pricing={pricing} />
			)}
		</div>
	);
};

TourDateListWrapper.propTypes = {
	id: PropTypes.string.isRequired,
	tourId: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
	inventoryData: PropTypes.object.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	inventoryData: getCalendarInventories(state, ownProps.id, ownProps.tourId),
});

export default connect(mapStateToProps)(TourDateListWrapper);
