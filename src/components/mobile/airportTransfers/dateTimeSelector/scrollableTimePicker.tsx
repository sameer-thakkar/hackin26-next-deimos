import { useEffect, useRef, useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { TriangleIndicatorLeft } from 'Assets/svg/airportTransfers/search';

import { TIME_FORMAT, TIME_FORMAT_DISPLAY } from 'Constants/airportTransfers';

const LIST_ITEM_HEIGHT = 5;
const PADDING_LIST_ITEM_HEIGHT = 6.25;

export const ScrollableTimePicker = ({
	onTimeSelect,
	initTime,
}: {
	initTime: string; // in TIME_FORMAT
	onTimeSelect: (time: Dayjs) => void;
}) => {
	// Parse the initTime to extract the hour, minute, and AM/PM components
	const initTimeParsed = dayjs(initTime, TIME_FORMAT);
	const initHour24 = initTimeParsed.hour();
	const initHour12 = initHour24 % 12 === 0 ? 12 : initHour24 % 12;

	const initMinute = initTimeParsed.minute();
	const initAmPmIndex = initHour24 < 12 ? 0 : 1;

	const [centerHourIndex, setCenterHourIndex] = useState(initHour12);
	const [centerMinuteIndex, setCenterMinuteIndex] = useState(initMinute);
	const [centerAmPmIndex, setCenterAmPmIndex] = useState(initAmPmIndex);
	const containerRef = useRef<HTMLDivElement>(null);

	const hourRef = useRef<HTMLUListElement>(null);
	const minuteRef = useRef<HTMLUListElement>(null);
	const amPmRef = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const observer = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						const element = entry.target as HTMLLIElement;
						const index = element.dataset.index;

						if (!index) return;

						if (element.parentElement === hourRef.current) {
							setCenterHourIndex(parseInt(index));
						}

						if (element.parentElement === minuteRef.current) {
							setCenterMinuteIndex(parseInt(index));
						}

						if (element.parentElement === amPmRef.current) {
							setCenterAmPmIndex(parseInt(index));
						}
					}
				});
			},
			{
				root: containerRef.current,
				rootMargin: '-60px 0px', // to start detection at .picker-window
				threshold: 0.5,
			},
		);

		const items = containerRef.current?.querySelectorAll('.number');

		items?.forEach(item => {
			observer.observe(item);
		});

		return () => {
			items?.forEach(item => observer.unobserve(item));
		};
	}, []);

	useEffect(() => {
		// scroll to respective centers on mount

		const hourElement = hourRef.current?.querySelector(
			`.number[data-index='${centerHourIndex}']`,
		);

		const minuteElement = minuteRef.current?.querySelector(
			`.number[data-index='${centerMinuteIndex}']`,
		);

		const amPmElement = amPmRef.current?.querySelector(
			`.number[data-index='${centerAmPmIndex}']`,
		);

		hourElement?.scrollIntoView({ block: 'center' });

		minuteElement?.scrollIntoView({ block: 'center' });

		amPmElement?.scrollIntoView({ block: 'center' });
	}, []);

	useEffect(() => {
		// set the time to the center values
		const hour = centerHourIndex;
		const minute = centerMinuteIndex;
		const amPm = centerAmPmIndex === 0 ? 'AM' : 'PM';

		const parsedTime = dayjs(
			` ${hour < 10 ? `0${hour}` : hour}:${
				minute < 10 ? `0${minute}` : minute
			} ${amPm}`,
			TIME_FORMAT_DISPLAY,
		);

		onTimeSelect(parsedTime);
	}, [centerAmPmIndex, centerHourIndex, centerMinuteIndex, onTimeSelect]);

	return (
		<TimePickerWrapper ref={containerRef} data-qa-marker='time-picker'>
			<TriangleIndicatorLeft />

			<div className='picker-window'></div>

			<ScrollableColumn>
				<NumberList ref={hourRef}>
					<li className='number-padding'></li>
					{Array.from({ length: 12 }).map((_, index) => (
						<li
							className={`number ${
								index + 1 === centerHourIndex ? 'center' : ''
							}`}
							key={index}
							data-index={index + 1}
						>
							{index + 1 < 10 ? `0${index + 1}` : index + 1}
						</li>
					))}
					<li className='number-padding'></li>
				</NumberList>
			</ScrollableColumn>

			<ScrollableColumn>
				<NumberList ref={minuteRef}>
					<li className='number-padding'></li>
					{Array.from({ length: 60 }).map((_, index) => (
						<li
							className={`number ${
								index === centerMinuteIndex ? 'center' : ''
							}`}
							key={index}
							data-index={index}
						>
							{index < 10 ? `0${index}` : index}
						</li>
					))}
					<li className='number-padding'></li>
				</NumberList>
			</ScrollableColumn>

			<ScrollableColumn>
				<NumberList ref={amPmRef}>
					<li className='number-padding'></li>
					{['AM', 'PM'].map((item, index) => (
						<li
							className={`number ${
								index === centerAmPmIndex ? 'center' : ''
							}`}
							key={index}
							data-index={index}
						>
							{item}
						</li>
					))}
					<li className='number-padding'></li>
				</NumberList>
			</ScrollableColumn>

			<TriangleIndicatorLeft className='right' />
		</TimePickerWrapper>
	);
};

const TimePickerWrapper = styled.div`
	position: relative;
	display: flex;
	justify-content: stretch;

	padding: 0 2.4rem;

	border-radius: 0.8rem;

	background-color: ${COLORS.GRAY.G8};

	overflow: hidden;
	max-height: 15rem;

	::before,
	::after {
		content: '';
		position: absolute;
		width: 100%;
		background: linear-gradient(
			180deg,
			rgba(248, 248, 248, 0) 0%,
			#f8f8f8 100%
		);

		height: 5rem;
		width: 100%;

		position: absolute;
		z-index: 4;
		left: 0;
		pointer-events: none;
	}

	::before {
		top: 0;
	}

	::after {
		bottom: 0;
	}

	svg {
		position: absolute;
		top: calc(50% - 1rem);
		left: 0;
	}

	.right {
		transform: rotate(-180deg);
		right: 0;
		left: auto;
	}

	.picker-window {
		position: absolute;

		width: calc(100% - 4.8rem);
		left: 2.4rem;
		top: calc(50% - 2.25rem);
		border-radius: 0.3rem;

		z-index: 0;

		background-color: ${COLORS.PURPS_LEVEL[10]};
		height: ${LIST_ITEM_HEIGHT}rem;
		pointer-events: none;
	}
`;

const ScrollableColumn = styled.div`
	overflow-y: scroll;
	height: 100%;
	flex: 1;

	scroll-snap-type: y mandatory;
	// hide scroll
	::-webkit-scrollbar {
		display: none;
	}
`;

const NumberList = styled.ul`
	display: flex;
	flex-direction: column;
	position: relative;

	z-index: 1;

	.number-padding {
		height: ${PADDING_LIST_ITEM_HEIGHT}rem;
	}

	.number {
		color: ${COLORS.GRAY.G4A};
		text-align: center;
		font-variant-numeric: lining-nums tabular-nums;
		font-family: 'halyard-display';
		font-size: 3.2rem;
		font-style: normal;
		font-weight: 500;
		letter-spacing: 0.06rem;

		padding: 0 1rem;

		scroll-snap-align: center;

		height: 4.5rem;
	}

	.center {
		color: ${COLORS.BRAND_COLORS.PURPS};
	}
`;
