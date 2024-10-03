/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

import { DropdownContainer } from '../locationPicker/style';

export const BaseCalendarContainer = styled(DropdownContainer)`
	left: 0;
	padding: 0;

	width: max-content;
	border-radius: 0.75rem;

	border: none;

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	max-height: initial;
`;

export const HeaderContainer = styled.div`
	background-color: ${COLORS.GRAY.G8};
	padding: 1.25rem 0.75rem 0.75rem 0.75rem;
	border-radius: 0.75rem 0.75rem 0 0;

	text-align: center;
`;

export const MonthSwitcher = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;

	svg {
		cursor: pointer;
		height: 1rem;
	}
`;

export const MonthTitle = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	color: ${COLORS.GRAY.G2};

	margin: 0 auto;
`;

export const WeekdaysWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	grid-column-gap: 0.75rem;
	margin-top: 1rem;
`;

export const WeekDay = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)}
	color: ${COLORS.GRAY.G4};
	padding: 0.375rem 0.25rem;
`;

export const DatesWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	grid-column-gap: 0.75rem;
	grid-row-gap: 0.75rem;
	padding: 1rem 0.875rem;
`;

export const Day = styled.div<{
	$isBeforeToday: boolean;
	$isToday: boolean;
	$isSelected: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)}
	color: ${COLORS.GRAY.G3};
	padding: 0.375rem 0.25rem;
	text-align: center;
	cursor: ${({ $isBeforeToday }) => ($isBeforeToday ? 'default' : 'pointer')};
	&:hover {
		border-radius: 0.375rem;
		background-color: ${COLORS.GRAY.G7};
	}

	${({ $isBeforeToday }) =>
		$isBeforeToday &&
		`
    :hover {
        background-color: initial;
    }
    color: ${COLORS.GRAY.G5};
`}

	${({ $isToday }) =>
		$isToday &&
		`
    position: relative;
    :: before {
        content: '';
        position: absolute;
        border-radius: 100%;
        background-color: ${COLORS.BRAND_COLORS.PURPS};
        width: 0.25rem;
        height: 0.25rem;
        top: 80%;
        left: 45%;
    }
    `}

${({ $isSelected }) =>
		$isSelected &&
		`
        border-radius: 0.375rem;
        color: ${COLORS.BRAND_COLORS.PURPS};	
		background-color: ${COLORS.BACKGROUND.FLOATING_PURPS};
	 `}
`;
