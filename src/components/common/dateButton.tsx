import React from 'react';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { getDayName } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

type Props = {
    date: any;
    isAvailable: boolean;
    isSoldOut: boolean;
    showMonth: boolean;
    isHighlighted: boolean;
    onClick?: (...args: any[]) => any;
    id: string;
};

const DateButton = ({ id, isAvailable, onClick, isHighlighted, showMonth, date, }: Props) => {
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

export default DateButton;
