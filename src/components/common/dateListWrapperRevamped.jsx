/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import HorizontalDateList from 'Containers/common/horizontalDateListRevamped';
import SingleDateBlock from 'Containers/common/singleDateRevamped';

/* Utilities */
import { getPricing } from 'Utils/stateUtils';
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';

const DateListWrapperElem = ({
	id,
	isComparisonTable,
	lang,
	comparisonTableProductInfo,
	pricing,
}) => {
	const [isCalendarOpen, toggleCalendar] = React.useState(false);
	const { inventoryStructure } = pricing;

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
				/>
			)}
		</div>
	);
};

const mapStateToProps = (state, ownProps) => ({
	pricing: getPricing(state, ownProps.id),
});

const DateListWrapper = connect(mapStateToProps)(DateListWrapperElem);

export default DateListWrapper;
