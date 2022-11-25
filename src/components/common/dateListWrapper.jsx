/* Node Dependencies */
import React, { useEffect } from 'react';
import classNames from 'classnames';

/* Components/Containers */
import HorizontalDateList from 'Containers/common/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';

/* Utilities */
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';

const DateListWrapper = ({
	id,
	lang,
	inventoryData,
	isComparisonTable,
	comparisonTableProductInfo,
	hidePrice,
	isAltFlow = false,
	isLtt = false,
	calendarOpenByDefault,
}) => {
	const [isCalendarOpen, toggleCalendar] = React.useState(
		calendarOpenByDefault,
	);
	const { inventoryStructure } = inventoryData;

	useEffect(() => {
		if (calendarOpenByDefault) toggleCalendar(calendarOpenByDefault);
	}, [calendarOpenByDefault]);

	const onCalendarClose = () => {
		toggleCalendar(false);
	};

	const onCalendarOpen = () => {
		toggleCalendar(true);
	};

	const dateListWrapperClassName = classNames('date-list-wrapper', {
		'comparison-table': isComparisonTable,
	});

	return (
		<div className={dateListWrapperClassName}>
			{isSingleDateProduct(inventoryStructure) ? (
				<SingleDateBlock id={id} />
			) : (
				<HorizontalDateList
					id={id}
					onClickMoreDates={onCalendarOpen}
					isCalendarOpen={isCalendarOpen}
					onClose={onCalendarClose}
					isComparisonTable={isComparisonTable}
					lang={lang}
					comparisonTableProductInfo={comparisonTableProductInfo}
					hidePrice={hidePrice}
					isAltFlow={isAltFlow}
					isLtt={isLtt}
				/>
			)}
		</div>
	);
};

export default DateListWrapper;
