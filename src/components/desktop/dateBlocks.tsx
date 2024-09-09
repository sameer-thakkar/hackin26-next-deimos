import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const DateBlockContainer = styled.div<{ $soldOut: boolean }>`
	display: flex;
	flex-direction: column;
	height: 4.625rem;
	padding: 0.5rem;
	align-items: center;
	justify-content: center;
	border-radius: 0.375rem;
	cursor: pointer;

	&:focus-visible,
	&:hover {
		${({ $soldOut }) =>
			$soldOut
				? `
			cursor: initial;
			background-color: ${colors.GREY_DS.G8};`
				: `
			background-color: ${colors.PURPS_LEVEL['10']};

			.text, .date {
				color: ${colors.PURPS};
			}`}
	}
`;

const ElementSection = styled.div<{ $soldOut?: boolean }>`
	width: 3.25rem;
	display: flex;
	justify-content: center;
	align-items: center;

	&.date-section {
		margin: 0.25rem 0;
	}

	.day-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
		color: ${colors.GREY['88']};
	}

	.date {
		color: ${({ $soldOut }) =>
			$soldOut ? colors.GREY['66'] : colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}

	.price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY['66']};
		margin-top: 0.375rem;

		&:hover {
			color: ${colors.PURPS};
		}
	}
`;

type Props = {
	id: any;
	dateObj: any;
	priceAsString: string | undefined;
	onClick: () => void;
	isSoldOut: boolean;
};

const DateBlock = (props: Props) => {
	const { dateObj, priceAsString, onClick, isSoldOut } = props;
	const dayName = dateObj.format('ddd').replace('.', '');
	const dateNumber = dateObj.format('D');
	const month = dateObj.format('MMM');
	return (
		<DateBlockContainer
			onClick={!isSoldOut ? onClick : undefined}
			role={'button'}
			tabIndex={0}
			$soldOut={isSoldOut}
		>
			<ElementSection>
				<LSpan className={'text day-name'}>{dayName}</LSpan>
			</ElementSection>
			<ElementSection className={'date-section'} $soldOut={isSoldOut}>
				<LSpan className={'text date'}>
					{month}&nbsp;{dateNumber}
				</LSpan>
			</ElementSection>
			<ElementSection>
				<LSpan className={'text price'}>
					{isSoldOut ? '-' : priceAsString}
				</LSpan>
			</ElementSection>
		</DateBlockContainer>
	);
};

export default DateBlock;
