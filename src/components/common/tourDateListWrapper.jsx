import React from 'react';
import PropTypes from 'prop-types';
import HorizontalTourDateList from 'Containers/common/horizontalTourDateList';
import SingleTourDate from 'Containers/common/singleTourDate';
import { trackEvent } from 'Utils/analytics';

const TourDateListWrapper = ({ id, tourId, pricing }) => {
	const [isCalendarOpen, toggleCalendar] = React.useState(false);
	const { sortedInventoryDatesByTour } = pricing;

	return (
		<div className='date-list-wrapper'>
			{sortedInventoryDatesByTour?.[tourId]?.length > 1 ? (
				<HorizontalTourDateList
					id={id}
					tourId={tourId}
					onClickMoreDates={() => {
						toggleCalendar(true);
						trackEvent({
							eventName: 'More Dates Button Clicked',
						});
					}}
					isCalendarOpen={isCalendarOpen}
					onClose={() => toggleCalendar(false)}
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
};

export default TourDateListWrapper;
