import { DateListItem, getFontDetailsByLabel } from '@headout/aer';
import { strings } from 'Constants/strings';
import PropTypes from 'prop-types';
import React from 'react';
import TYPE_LABELS from 'Static/typography/labels';
import styled from 'styled-components';
import { formatToDay } from 'Utils/dateUtils';

import Conditional from './conditional';
import LSpan from './localizedTags/localizedSpan';

const TourDateButtonContainer = styled.div`
	background: none;

	& > div {
		margin-top: 0;
	}

	.month-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}

	.price {
		&.unavailable {
			text-transform: capitalize;
		}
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
	isSoldOut,
	hidePrice,
}) => {
	const handleClick = () => {
		if (isAvailable && onClick) onClick(id);
	};

	const getPriceFallbackString = () => {
		switch (true) {
			case hidePrice:
				return null;
			case isSoldOut:
				return strings.CMN_SOLD_OUT?.toLocaleLowerCase();
			case !isAvailable:
				return '-';
			default:
				return null;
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
				price={!hidePrice ? price : null}
				priceFallbackString={getPriceFallbackString()}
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
