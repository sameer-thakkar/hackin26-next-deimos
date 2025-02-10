import React from 'react';
import { connect } from 'react-redux';

import HorizontalTourDateList from 'Containers/common/horizontalTourDateList';
import SingleTourDate from 'Containers/common/singleTourDate';

import { trackEvent } from 'Utils/analytics';
import { getCalendarInventories } from 'Utils/stateUtils';

type TourDateListWrapperProps = {
	id: string;
	tourId: string;
	pricing: any;
	inventoryData: any;
	tourIndex?: number[];
	scrollToSelectionBlock?: () => void;
	showOriginalPriceAsPrimary?: boolean;
};

const TourDateListWrapper = ({
	id,
	tourId,
	pricing,
	inventoryData,
	tourIndex,
	scrollToSelectionBlock,
	showOriginalPriceAsPrimary = false,
}: TourDateListWrapperProps) => {
	const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
	const { sortedInventoryDates } = inventoryData;

	const toggleCalendar = () => {
		setIsCalendarOpen(state => !state);
	};

	return (
		<div className='date-list-wrapper' data-qa-marker='date-strip'>
			{sortedInventoryDates?.length > 1 ? (
				<HorizontalTourDateList
					// @ts-expect-error TS(2769): No overload matches this call.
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
					tourIndex={tourIndex}
					scrollToSelectionBlock={scrollToSelectionBlock}
					showOriginalPriceAsPrimary={showOriginalPriceAsPrimary}
				/>
			) : (
				<SingleTourDate id={id} tourId={tourId} pricing={pricing} />
			)}
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	inventoryData:
		getCalendarInventories(state, ownProps.id, ownProps.tourId) || {},
});

export default connect(mapStateToProps)(TourDateListWrapper);
