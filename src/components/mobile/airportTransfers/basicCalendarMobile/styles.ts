/* eslint-disable-next-line no-restricted-imports */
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

	padding: 0.75rem 1.5rem;
	margin: 0 -1.5rem;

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

	height: calc(100% - 8.125rem);

	margin: 0.625rem -1.5rem;
	padding: 0 1.5rem;

	h4 {
		margin-left: 0.625rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}

	${DatesWrapper} {
		padding: 0;
		margin: 1.5rem 0;
	}
`;

export const MonthWrapper = styled.div`
	margin-bottom: 1.5rem;

	border-bottom: 1px solid ${COLORS.GRAY.G6};
`;

export const StyledDay = styled(Day)`
	:hover {
		background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	}
`;
