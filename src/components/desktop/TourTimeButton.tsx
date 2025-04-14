import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getHumanReadableTime } from 'Utils/dateUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTimeButton = styled.div<{ $disableActiveCursor: boolean }>`
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G6};
	padding: 0.875rem 1.0625rem;
	height: 3rem;
	border-radius: 0.25rem;
	margin-right: 1rem;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;

	.tour-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}

	&.active {
		background-color: ${colors.PURPS};
		border-color: ${colors.PURPS};
		color: ${colors.WHITE};
		${({ $disableActiveCursor }) =>
			$disableActiveCursor && 'cursor: default'};
	}
`;

const TourTimeButton = ({
	isActive,
	timeSlot,
	onTimeSlotClick,
	disableActiveCursor = false,
}: {
	isActive?: boolean;
	timeSlot: string;
	onTimeSlotClick: (timeSlot: any) => void;
	disableActiveCursor?: boolean;
}) => {
	const setTime = () => {
		onTimeSlotClick(timeSlot);
	};

	return (
		<StyledTimeButton
			className={isActive ? 'active' : ''}
			onClick={setTime}
			$disableActiveCursor={disableActiveCursor}
		>
			<span className='tour-time'>
				{getHumanReadableTime(timeSlot)?.toUpperCase() || null}
			</span>
		</StyledTimeButton>
	);
};

export default TourTimeButton;
