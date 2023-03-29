import React from 'react';
import PropTypes from 'prop-types';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { getDayName } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

const DateButton = ({
	id,
	isAvailable,
	onClick,
	isHighlighted,
	showMonth,
	date,
}) => {
	const handleClick = () => {
		if (isAvailable) {
			if (onClick) onClick(id);
		} else {
			notify.show(strings.UNAVAILABLE_ON_DATE, 'info', 2000);
		}
	};

	return (
		<div className='date-button-container'>
			<Conditional if={showMonth}>
				<LSpan className='month-text'>{date.format("MMM 'YY")}</LSpan>
			</Conditional>
			<div
				className={`date-button-wrapper ${
					isHighlighted ? 'selected' : ''
				}`}
				onClick={handleClick}
			>
				<LSpan
					className={`day-name ${isHighlighted ? 'selected' : ''} ${
						isAvailable ? '' : 'unavailable'
					}`}
				>
					{getDayName(date).toUpperCase()}
				</LSpan>
				<span
					className={`date-number ${
						isHighlighted ? 'selected' : ''
					} ${isAvailable ? '' : 'unavailable'}`}
				>
					{date.format('D')}
				</span>
			</div>
		</div>
	);
};

DateButton.propTypes = {
	date: PropTypes.object.isRequired, // Moment date object
	isAvailable: PropTypes.bool.isRequired,
	isSoldOut: PropTypes.bool.isRequired,
	showMonth: PropTypes.bool.isRequired,
	isHighlighted: PropTypes.bool.isRequired,
	onClick: PropTypes.func,
	id: PropTypes.string.isRequired,
};

export default DateButton;
