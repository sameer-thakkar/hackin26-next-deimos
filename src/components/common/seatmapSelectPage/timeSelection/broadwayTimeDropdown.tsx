import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useRouter } from 'next/router';

import { Box, Icon, Text } from '@headout/eevee';
import SvgChevronDown from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getBooking, getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

interface TimeSlot {
	startTime: string;
}

interface BroadwayTimeDropdownProps {
	timeSlots: TimeSlot[];
	onTimeChange: (params: { time: string }) => void;
	onConfirm?: () => void;
	id: string;
}

interface BookingState {
	selectedTime?: string;
}

const CONSTANTS = {
	CONTENT_DELAY: 150,
	DROPDOWN_MAX_HEIGHT: '264px',
	ANIMATION_DURATION: '0.2s',
	Z_INDEX: 1000,
} as const;

const dropdownStyles = {
	container: css({ position: 'relative' }),

	trigger: css({
		padding: 'space.20',
		border: '1px solid rgba(226, 226, 226, 1)',
		textStyle: 'ui.label.medium',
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
		'&:focus-visible': {
			outline: '2px solid rgba(128, 0, 255, 0.3)',
			outlineColor: 'semantic.surface.dark.primary.2',
			outlineOffset: '2px',
		},
	}),
	chevron: (isOpen: boolean) =>
		css({
			transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
			transition: `transform ${CONSTANTS.ANIMATION_DURATION} ease`,
		}),

	dropdown: css({
		position: 'absolute',
		top: '100%',
		left: 0,
		right: 0,
		zIndex: CONSTANTS.Z_INDEX,
		backgroundColor: 'white',
		border: '1px solid rgba(226, 226, 226, 1)',
		borderRadius: 'radius.12',
		padding: 'space.16',
		marginTop: 'space.4',
		boxShadow:
			'0px 2px 8px 0px rgba(0, 0, 0, 0.1), 0px 0px 1px 0px rgba(0, 0, 0, 0.1)',
		maxHeight: CONSTANTS.DROPDOWN_MAX_HEIGHT,
		overflowY: 'auto',
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
		'&::-webkit-scrollbar': {
			display: 'none',
		},
	}),

	timeSlotBase: css({
		paddingX: 'space.12',
		paddingY: 'space.16',
		textStyle: 'subheading.large',
		borderRadius: 'radius.8',
		cursor: 'pointer',
		border: '1px solid rgba(226, 226, 226, 1)',
		'&:hover': {
			backgroundColor: 'rgba(245, 245, 245, 1)',
		},
		'&:focus-visible': {
			outline: '2px solid rgba(128, 0, 255, 0.3)',
			outlineOffset: '1px',
		},
	}),

	timeSlotSelected: css({
		background:
			'var(--Color-Semantic-Surface-light-primary-1, rgba(243, 233, 255, 1))',
		border: '1px solid var(--Color-Semantic-Primary-Purps-Primary, rgba(128, 0, 255, 1))',
		color: 'rgba(128, 0, 255, 1)',
	}),
};

export const BroadwayTimeDropdown: React.FC<BroadwayTimeDropdownProps> = ({
	timeSlots,
	onTimeChange,
	onConfirm,
	id,
}) => {
	const intl = useIntlAdapter();
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [showContent, setShowContent] = useState<boolean>(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLDivElement>(null);

	const { selectedTime }: BookingState = useAppSelector(state =>
		getBooking(state, id),
	);
	const router = useRouter();
	const currentLanguageCode = useAppSelector(getCurrentLanguageCode);
	const currentLang = (router.query.lang as string) || currentLanguageCode;

	const displayText = useMemo(() => {
		return selectedTime
			? getHumanReadableTime(selectedTime, currentLang)
			: intl.t('SELECT_PREFERRED_TIME');
	}, [selectedTime, currentLang, intl]);

	const handleClickOutside = useCallback((event: MouseEvent) => {
		if (
			dropdownRef.current &&
			!dropdownRef.current.contains(event.target as Node)
		) {
			setIsOpen(false);
		}
	}, []);

	const handleToggleDropdown = useCallback(() => {
		setIsOpen(prev => !prev);
	}, []);

	const handleTimeSlotSelect = useCallback(
		(timeSlot: TimeSlot) => {
			onTimeChange({ time: timeSlot.startTime });
			onConfirm?.();
			setIsOpen(false);
		},
		[onTimeChange, onConfirm],
	);

	const handleKeyDown = useCallback(
		(event: React.KeyboardEvent) => {
			switch (event.key) {
				case 'Escape':
					setIsOpen(false);
					triggerRef.current?.focus();
					break;
				case 'Enter':
				case ' ':
					event.preventDefault();
					handleToggleDropdown();
					break;
				case 'ArrowDown':
					event.preventDefault();
					if (!isOpen) {
						setIsOpen(true);
					} else {
						// Focus next item logic could be implemented here
					}
					break;
				case 'ArrowUp':
					event.preventDefault();
					// Focus previous item logic could be implemented here
					break;
			}
		},
		[isOpen, handleToggleDropdown],
	);

	const handleTimeSlotKeyDown = useCallback(
		(event: React.KeyboardEvent, timeSlot: TimeSlot, index: number) => {
			switch (event.key) {
				case 'Enter':
				case ' ':
					event.preventDefault();
					handleTimeSlotSelect(timeSlot);
					break;
				case 'Escape':
					setIsOpen(false);
					triggerRef.current?.focus();
					break;
				case 'ArrowDown':
					event.preventDefault();
					if (index < timeSlots.length - 1) {
						const nextElement = event.currentTarget
							.nextElementSibling as HTMLElement;
						nextElement?.focus();
					}
					break;
				case 'ArrowUp':
					event.preventDefault();
					if (index > 0) {
						const prevElement = event.currentTarget
							.previousElementSibling as HTMLElement;
						prevElement?.focus();
					} else {
						triggerRef.current?.focus();
						setIsOpen(false);
					}
					break;
			}
		},
		[handleTimeSlotSelect, timeSlots.length],
	);

	useEffect(() => {
		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		}

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isOpen, handleClickOutside]);

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			setShowContent(true);
		}, CONSTANTS.CONTENT_DELAY);

		return () => {
			clearTimeout(timeoutId);
		};
	}, []);

	if (!timeSlots?.length) {
		return null;
	}

	return (
		<Conditional if={showContent}>
			<div ref={dropdownRef} style={{ position: 'relative' }}>
				<Box className={dropdownStyles.container}>
					<div
						ref={triggerRef}
						className={dropdownStyles.trigger}
						onClick={handleToggleDropdown}
						onKeyDown={handleKeyDown}
						role='combobox'
						aria-expanded={isOpen}
						aria-haspopup='listbox'
						aria-controls={`${id}-dropdown`}
						aria-label='Select time slot'
						tabIndex={0}
					>
						<Text>{displayText}</Text>
						<Icon
							svg={SvgChevronDown}
							width={16}
							className={dropdownStyles.chevron(isOpen)}
							aria-hidden='true'
						/>
					</div>

					{isOpen && (
						<Box
							className={dropdownStyles.dropdown}
							role='listbox'
							aria-label='Available time slots'
							id={`${id}-dropdown`}
							style={
								{
									scrollbarWidth: 'none',
									msOverflowStyle: 'none',
								} as React.CSSProperties
							}
						>
							{timeSlots.map((timeSlot, index) => {
								const isSelected =
									selectedTime === timeSlot.startTime;
								const timeDisplay = getHumanReadableTime(
									timeSlot.startTime,
									currentLang,
								);

								return (
									<Box
										className={cx(
											dropdownStyles.timeSlotBase,
											isSelected
												? dropdownStyles.timeSlotSelected
												: '',
										)}
										onClick={() =>
											handleTimeSlotSelect(timeSlot)
										}
										onKeyDown={(
											event: React.KeyboardEvent,
										) =>
											handleTimeSlotKeyDown(
												event,
												timeSlot,
												index,
											)
										}
										key={timeSlot.startTime}
										role='option'
										aria-selected={isSelected}
										tabIndex={0}
										data-testid={`time-slot-${timeSlot.startTime}`}
									>
										{timeDisplay}
									</Box>
								);
							})}
						</Box>
					)}
				</Box>
			</div>
		</Conditional>
	);
};
