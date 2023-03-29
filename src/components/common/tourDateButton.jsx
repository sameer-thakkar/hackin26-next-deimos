import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { DateListItem } from '@headout/aer';

import { formatToDay } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

const TourDateButtonContainer = styled.div`
	background: none;

	& > div {
		margin-top: 0;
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
	date,
	onClick,
	price,
	isSoldOut,
	hidePrice,
	isWhiteWashed = false,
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
		<TourDateButtonContainer data-qa-marker='tour-date-btn'>
			<DateListItem
				onClick={handleClick}
				dayName={formatToDay(date)}
				isSelected={isHighlighted}
				isAvailable={isAvailable}
				formattedDate={date.format('MMM D')}
				price={!hidePrice ? price : null}
				priceFallbackString={getPriceFallbackString()}
				isWhiteWashed={isWhiteWashed}
			/>
		</TourDateButtonContainer>
	);
};

TourDateButton.propTypes = {
	date: PropTypes.object.isRequired, // Moment date object
	isAvailable: PropTypes.bool.isRequired,
	isSoldOut: PropTypes.bool.isRequired,
	isHighlighted: PropTypes.bool.isRequired,
	onClick: PropTypes.func,
	id: PropTypes.string.isRequired,
};

export default TourDateButton;
