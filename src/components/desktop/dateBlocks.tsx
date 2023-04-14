import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const DateBlockContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 7.4em;
	padding: 0.8rem;
	align-items: center;
	justify-content: center;
	border-radius: 0.6em;
	cursor: pointer;

	&:hover {
		background-color: ${colors.PURPS_LEVEL[10]};

		.text {
			color: ${colors.PURPS};
		}
	}
`;

const ElementSection = styled.div`
	width: 5.2em;
	display: flex;
	justify-content: center;
	align-items: center;

	&.date-section {
		margin: 0.4rem 0;
	}

	.day-name {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	.text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
		color: ${colors.GREY['88']};
	}

	.date {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};

		&:hover {
			color: ${colors.PURPS};
		}
	}

	.price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY['66']};
		margin-top: 0.6rem;

		&:hover {
			color: ${colors.PURPS};
		}
	}
`;

type Props = {};

const DateBlock = (props: Props) => {
	// @ts-expect-error TS(2339): Property 'dateObj' does not exist on type 'Props'.
	const { dateObj, priceAsString, onClick } = props;
	const dayName = dateObj.format('ddd').replace('.', '');
	const dateNumber = dateObj.format('D');
	const month = dateObj.format('MMM');
	return (
		<DateBlockContainer onClick={onClick}>
			<ElementSection>
				<LSpan className={'text day-name'}>{dayName}</LSpan>
			</ElementSection>
			<ElementSection className={'date-section'}>
				<LSpan className={'text date'}>
					{month}&nbsp;{dateNumber}
				</LSpan>
			</ElementSection>
			<ElementSection>
				<LSpan className={'text price'}>{priceAsString}</LSpan>
			</ElementSection>
		</DateBlockContainer>
	);
};

export default DateBlock;
