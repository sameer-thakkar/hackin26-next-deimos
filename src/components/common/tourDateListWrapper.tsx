import React from 'react';

import HorizontalTourDateList from 'Containers/common/horizontalTourDateList';
import SingleTourDate from 'Containers/common/singleTourDate';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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

const ConnectedTourDateListWrapper = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<TourDateListWrapper
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

export default ConnectedTourDateListWrapper;
