/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const DateBlockContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 7.4em;
	width: 6.2em;
	align-items: center;
	justify-content: center;
	&:hover {
		background-color: ${colors.WISP_PINK};
		.text {
			color: ${colors.PINK};
		}
	}
	border-radius: 0.6em;
	cursor: pointer;
`;

const ElementSection = styled.div`
	height: 1.6em;
	width: 5.4em;
	display: flex;
	justify-content: center;
	align-items: center;
	&.date-section {
		margin: 0.6em 0;
	}
	.text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
		color: ${colors.GREY['88']};
	}
	.date {
		color: ${colors.GREY['44']};
		&:hover {
			color: ${colors.PINK};
		}
	}
	.price {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_XS)};
		color: ${colors.GREY['66']};
		&:hover {
			color: ${colors.PINK};
		}
	}
`;

const DateBlock = props => {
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

DateBlock.propTypes = {};

export default DateBlock;
