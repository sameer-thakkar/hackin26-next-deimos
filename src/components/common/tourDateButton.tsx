import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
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

type Props = {
    date: any;
    isAvailable: boolean;
    isSoldOut: boolean;
    isHighlighted: boolean;
    onClick?: (...args: any[]) => any;
    id: string;
};

// @ts-expect-error TS(2339): Property 'price' does not exist on type 'Props'.
const TourDateButton = ({ id, isAvailable, isHighlighted, date, onClick, price, isSoldOut, hidePrice, isWhiteWashed = false, }: Props) => {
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

export default TourDateButton;
