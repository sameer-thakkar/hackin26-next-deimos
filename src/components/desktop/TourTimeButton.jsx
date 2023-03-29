import React from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { getHumanReadableTime } from 'Utils/dateUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTimeButton = styled.div`
	color: ${colors.GREY_DS.G2};
	border: 1px solid ${colors.GREY_DS.G6};
	padding: 1.4rem 1.7rem;
	height: 4.8rem;
	border-radius: 0.4rem;
	margin-right: 1.6rem;
	cursor: pointer;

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
	isSeatMap,
	onTimeSlotClick,
	disableActiveCursor = false,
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
				{getHumanReadableTime(timeSlot).toUpperCase()}
			</span>
		</StyledTimeButton>
	);
};

export default TourTimeButton;
