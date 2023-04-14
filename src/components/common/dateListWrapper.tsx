import React, { useEffect } from 'react';
import classNames from 'classnames';

import HorizontalDateList from 'Containers/common/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';

import { isSingleDateProduct } from 'Utils/bookingFlowUtils';

const DateListWrapper = ({
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	id,
	// @ts-expect-error TS(7031): Binding element 'lang' implicitly has an 'any' typ... Remove this comment to see the full error message
	lang,
	// @ts-expect-error TS(7031): Binding element 'inventoryData' implicitly has an ... Remove this comment to see the full error message
	inventoryData,
	// @ts-expect-error TS(7031): Binding element 'isComparisonTable' implicitly has... Remove this comment to see the full error message
	isComparisonTable,
	// @ts-expect-error TS(7031): Binding element 'comparisonTableProductInfo' impli... Remove this comment to see the full error message
	comparisonTableProductInfo,
	// @ts-expect-error TS(7031): Binding element 'hidePrice' implicitly has an 'any... Remove this comment to see the full error message
	hidePrice,
	isAltFlow = false,
	isLtt = false,
	// @ts-expect-error TS(7031): Binding element 'calendarOpenByDefault' implicitly... Remove this comment to see the full error message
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
					// @ts-expect-error TS(2769): No overload matches this call.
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
