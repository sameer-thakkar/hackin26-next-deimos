import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css, keyframes } from 'styled-components';

import DateListItem from '@headout/aer/src/molecules/DateListItem';

import { formatToDay } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const shimmer = keyframes`
	from {
		left: -100%;
	}
	to {
		left: 100%;
	}
`;

const loadingPriceCSS = css`
	height: 1rem;
	width: 2.625rem;
	border-radius: 0.125rem;
	overflow: hidden;
	background-color: var(--loader-background);
	&:after {
		background: linear-gradient(
			95deg,
			var(--gradient-primary) 0%,
			var(--gradient-primary) 10%,
			var(--gradient-secondary) 50.37%,
			var(--gradient-primary) 80%,
			var(--gradient-primary) 100%
		);
		transform: rotate(12deg);
		content: '';
		display: block;
		height: 2.25rem;
		width: 1.25rem;
		left: 0px;
		top: -0.625rem;
		position: absolute;
		animation: ${shimmer} 1.5s ease-in-out infinite;
	}

	@media (max-width: 768px) {
		width: 2.1875rem;
		height: 0.75rem;
	}
`;

const TourDateButtonContainer = styled.div<{
	$isLoading: boolean;
	$isSelected: boolean;
}>`
	background: none;

	& > button {
		margin-top: 0;
	}

	.price {
		min-height: 1.25rem;
		@media (max-width: 768px) {
			min-height: 0.75rem;
		}
		&.unavailable {
			text-transform: capitalize;
		}
	}
	.price {
		${({ $isSelected }) =>
			$isSelected
				? css`
						--loader-background: ${colors.PURPS_LEVEL[15]};
						--gradient-primary: ${colors.PURPS_LEVEL[20]};
						--gradient-secondary: ${colors.GREY.FLOATING};
				  `
				: css`
						--loader-background: ${colors.GREY_DS.G8};
						--gradient-secondary: ${colors.GREY_DS.G6};
						--gradient-primary: ${colors.GREY_DS.G6}00;
				  `};
		position: relative;
		${({ $isLoading }) => $isLoading && loadingPriceCSS}
	}
`;

type Props = {
	date: any;
	isAvailable: boolean;
	isSoldOut: boolean;
	isHighlighted: boolean;
	onClick?: (...args: any[]) => any;
	id: string;
	isWhiteWashed: boolean;
	isNarrow: boolean;
	isLoading?: boolean;
	hidePrice?: boolean;
	price?: string;
	isDiscounted?: boolean;
};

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
	isLoading = false,
	isNarrow = false,
	isDiscounted = false,
}: Props) => {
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
		<TourDateButtonContainer
			$isLoading={isLoading}
			$isSelected={isHighlighted}
			data-qa-marker='tour-date-btn'
			onClick={handleClick}
		>
			<DateListItem
				isNarrow={isNarrow}
				dayName={formatToDay(date)}
				isSelected={isHighlighted}
				isAvailable={isAvailable}
				formattedDate={date.format('MMM D')}
				price={!hidePrice && !isLoading ? price : null}
				priceFallbackString={getPriceFallbackString()}
				isWhiteWashed={isWhiteWashed}
				isDiscounted={isDiscounted}
			/>
		</TourDateButtonContainer>
	);
};

export default TourDateButton;
