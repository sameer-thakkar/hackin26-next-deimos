import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

import { Box, Dropdown, Icon, Text } from '@headout/eevee';
import SvgChevronDown from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import { css, cx } from '@headout/pixie/css';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { getBooking, getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

interface TimeSlot {
	startTime: string;
}

interface TimeDropdownProps {
	id: string;
	timeSlots: TimeSlot[];
	onTimeChange: (params: { time: string }) => void;
	onConfirm?: () => void;
}

interface BookingState {
	selectedTime?: string;
}

const DROPDOWN_CONSTANTS = {
	CONTENT_DELAY: 150,
	MAX_HEIGHT: '254px',
	Z_INDEX: 1000,
	MIN_WIDTH: '334px',
} as const;

const dropdownStyles = {
	trigger: css({
		padding: 'space.20',
		border: '1px solid rgba(226, 226, 226, 1)',
		textStyle: 'Semantics/UI Label/Medium',
		borderRadius: 'radius.12',
		width: '100%',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		cursor: 'pointer',
		backgroundColor: 'white',
		'&:hover': {
			borderColor: 'rgba(200, 200, 200, 1)',
		},
	}),

	content: css({
		zIndex: DROPDOWN_CONSTANTS.Z_INDEX,
		width: '100%',
		minWidth: DROPDOWN_CONSTANTS.MIN_WIDTH,
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
		maxHeight: DROPDOWN_CONSTANTS.MAX_HEIGHT,
	}),

	timeSlotBase: css({
		paddingX: 'space.12',
		paddingY: 'space.16',
		textStyle: 'Semantics/Subheading/Large',
		borderRadius: 'radius.8',
		cursor: 'pointer',
		'&:hover': {
			backgroundColor: 'rgba(245, 245, 245, 1)',
		},
		border: '1px solid rgba(226, 226, 226, 1)',
	}),

	timeSlotSelected: css({
		background:
			'var(--Color-Semantic-Surface-light-primary-1, rgba(243, 233, 255, 1))',
		border: '1px solid var(--Color-Semantic-Primary-Purps-Primary, rgba(128, 0, 255, 1))',
		color: 'rgba(128, 0, 255, 1)',
	}),

	chevronIcon: (isOpen: boolean) =>
		css({
			transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
			transition: 'transform 0.2s ease',
		}),
} as const;

export const TimeDropdown: React.FC<TimeDropdownProps> = ({
	id,
	timeSlots,
	onTimeChange,
	onConfirm,
}) => {
	const { selectedTime }: BookingState = useSelector((state: any) =>
		getBooking(state, id),
	);
	const language = useSelector((state: any) => getCurrentLanguageCode(state));

	const handleTimeSelect = useCallback(
		(timeSlot: TimeSlot) => {
			onTimeChange({ time: timeSlot.startTime });
			onConfirm?.();
		},
		[onTimeChange, onConfirm],
	);

	const renderTriggerContent = () => (
		<>
			<Text>
				{selectedTime
					? getHumanReadableTime(selectedTime, language)
					: strings.SELECT_TIME}
			</Text>
			<Icon
				svg={SvgChevronDown}
				width={16}
				className={dropdownStyles.chevronIcon(true)}
			/>
		</>
	);

	const renderTimeSlotItem = (timeSlot: TimeSlot) => {
		const isSelected = selectedTime === timeSlot.startTime;

		return (
			<Dropdown.Item
				key={timeSlot.startTime}
				className={cx(
					dropdownStyles.timeSlotBase,
					isSelected ? dropdownStyles.timeSlotSelected : '',
				)}
				onClick={() => handleTimeSelect(timeSlot)}
			>
				{getHumanReadableTime(timeSlot.startTime, language)}
			</Dropdown.Item>
		);
	};

	return (
		<Dropdown.Root defaultOpen modal={false}>
			<Dropdown.Trigger tabIndex={-1}>
				<Box className={dropdownStyles.trigger}>
					{renderTriggerContent()}
				</Box>
			</Dropdown.Trigger>

			<Dropdown.Content
				className={dropdownStyles.content}
				data-testid='time-dropdown-menu'
			>
				{timeSlots.map(renderTimeSlotItem)}
			</Dropdown.Content>
		</Dropdown.Root>
	);
};
