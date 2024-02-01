import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import {
	DatesWrapper,
	Day,
} from 'Components/desktop/airportTransfersSelectPage/basicCalendar/style';

import TYPE_LABELS from 'Static/typography/labels';

export const CalendarContainer = styled.div`
	flex: 1;
	max-height: 100%;
`;

export const WeekdaysWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	text-align: center;

	padding: 1.2rem 2.4rem;
	margin: 0 -2.4rem;

	background-color: ${COLORS.GRAY.G8};

	.weekday {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		color: ${COLORS.GRAY.G4};
	}
`;

export const MonthsWrapper = styled.div`
	display: flex;
	flex-direction: column;
	overflow-y: auto;

	height: calc(100% - 13rem);

	margin: 1rem -2.4rem;
	padding: 0 2.4rem;

	h4 {
		margin-left: 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}

	${DatesWrapper} {
		padding: 0;
		margin: 2.4rem 0;
	}
`;

export const MonthWrapper = styled.div`
	margin-bottom: 2.4rem;

	border-bottom: 1px solid ${COLORS.GRAY.G6};
`;

export const StyledDay = styled(Day)`
	:hover {
		background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	}
`;
