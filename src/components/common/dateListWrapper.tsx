import React, { useEffect } from 'react';
import classNames from 'classnames';

import HorizontalDateList from 'Containers/common/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';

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
	closeDateChangedBanner,
	trackDateChangeFunc,
}: any) => {
	const [isCalendarOpen, toggleCalendar] = React.useState(
		calendarOpenByDefault,
	);
	const { inventoryMap } = inventoryData;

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
			{isSingleDateProduct(inventoryMap) ? (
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
					closeDateChangedBanner={closeDateChangedBanner}
					trackDateChangeFunc={trackDateChangeFunc}
				/>
			)}
		</div>
	);
};

export default DateListWrapper;
