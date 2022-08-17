/* Node Dependencies */
import React from 'react';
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
}) => {
	const [isCalendarOpen, toggleCalendar] = React.useState(false);
	const { inventoryStructure } = inventoryData;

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
				/>
			)}
		</div>
	);
};

export default DateListWrapper;
