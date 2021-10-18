import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { notify } from './notify';
import { DateListItem, getFontDetailsByLabel } from '@headout/aer';
import { formatToDay } from 'Utils/dateUtils';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const TourDateButtonContainer = styled.div`
	background: none;

	> div {
		&.selected {
			background-color: ${colors.PURPS_LEVEL_10};

			&:hover {
				border-color: ${colors.PURPS};
			}
		}
	}

	.month-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.price {
		&.unavailable {
			color: white !important;
		}
	}

	.day-name.selected,
	.date-number.selected,
	.price.selected {
		color: ${colors.PURPS} !important;
	}
`;

const TourDateButton = ({
	id,
	isAvailable,
	isHighlighted,
	showMonth,
	date,
	onClick,
	price,
}) => {
	const handleClick = () => {
		if (isAvailable) {
			if (onClick) onClick(id);
		}
	};

	return (
		<TourDateButtonContainer>
			<Conditional if={showMonth}>
				<LSpan className='month-text'>{date.format("MMM 'YY")}</LSpan>
			</Conditional>
			<DateListItem
				onClick={handleClick}
				dayName={formatToDay(date)}
				isSelected={isHighlighted}
				isAvailable={isAvailable}
				formattedDate={date.format('MMM D')}
				price={price}
			/>
		</TourDateButtonContainer>
	);
};

TourDateButton.propTypes = {
	date: PropTypes.object.isRequired, // Moment date object
	isAvailable: PropTypes.bool.isRequired,
	isSoldOut: PropTypes.bool.isRequired,
	showMonth: PropTypes.bool.isRequired,
	isHighlighted: PropTypes.bool.isRequired,
	onClick: PropTypes.func,
	id: PropTypes.string.isRequired,
};

export default TourDateButton;
