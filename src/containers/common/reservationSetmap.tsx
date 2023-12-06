import { useEffect, useMemo, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

import { InlineLoader } from 'Components/common/seatmapSelectPage/timeSelection/styles';

import { SeatmapTickSvg } from 'Assets/svg/selectScreen';

import {
	mapBroadwayInboundSectionColors,
	mapBroadwayInboundSectionName,
} from 'Utils/bookingFlowUtils';
import { isEven } from 'Utils/gen';
import { cleanSeatMapSvg } from 'Utils/svgUtils';

const SeatmapContainer = styled.div<{
	$seatSelector?: string;
	$seatsCount?: number;
	$highlighterPosition?: { x?: number; y?: number };
	$highlightSize: number;
	$tickContainerSize: number;
	$sectionColor: string;
	$uid?: string;
}>`
	@keyframes animateSeats {
		from {
			background-color: initial;
			z-index: initial;
			opacity: initial;
		}
		to {
			fill: ${({ $sectionColor }) => $sectionColor};
		}
	}
	@keyframes highlighterFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes ${({ $uid }) => `pulsateHighlighter${$uid ?? ''}`} {
		0% {
			opacity: 0;
		}
		32% {
			opacity: 0;
		}
		33% {
			opacity: 1;
			transform: ${({ $highlighterPosition }) =>
					`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`}
				scale(1);
		}
		100% {
			opacity: 0;
			transform: ${({ $highlighterPosition }) =>
					`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`}
				scale(2);
		}
	}

	width: 100%;
	height: 100%;
	position: relative;

	&::before,
	&::after {
		content: '';
		position: absolute;
		width: ${({ $highlightSize }) => `${$highlightSize}px`};
		height: ${({ $highlightSize }) => `${$highlightSize}px`};
		left: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		top: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		transform: ${({ $highlighterPosition }) =>
			`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`};
		border-radius: 100%;
		border: 0.1206rem solid ${({ $sectionColor }) => $sectionColor};
		opacity: 0;
		z-index: 5;
	}
	&::before {
		background: ${({ $sectionColor }) => `${$sectionColor}30`};
		animation: highlighterFadeIn 300ms cubic-bezier(0.6, 0, 0.4, 1) 600ms
			forwards;
		box-shadow: 0 0 100rem 100rem ${COLORS.GRAY.G7}40;
	}
	&::after {
		opacity: 0;
		animation: ${({ $uid }) => `pulsateHighlighter${$uid ?? ''}`} 1.5s
			ease-in-out 1.5s infinite;
	}

	svg {
		width: 100%;
		height: 100%;
		position: absolute;
		z-index: 0;
	}
	.tick-container {
		width: ${({ $tickContainerSize }) => `${$tickContainerSize}px`};
		height: ${({ $tickContainerSize }) => `${$tickContainerSize}px`};
		left: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		top: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		position: absolute;
		z-index: 10;
		display: flex;
		justify-content: center;
		align-items: center;
		opacity: 0;
		animation: highlighterFadeIn 400ms cubic-bezier(0.6, 0, 0.4, 1) 1.1s
			forwards;
		svg {
			width: 60%;
			height: 60%;
		}
	}
	${({ $seatSelector }) => `
		${$seatSelector} {
			z-index: 100;
			animation: animateSeats 400ms cubic-bezier(0.6, 0, 0.4, 1) 1.1s forwards;
		}
	`}
`;

type ReservationSeatmapProps = {
	id: string;
	uid?: string;
	seatsObject: any;
};

export const ReservationSetmap = ({
	id,
	seatsObject,
	uid,
}: ReservationSeatmapProps) => {
	const url = `https://cdn-s3.headout.com/lofi-seatmaps/${id}.svg`;
	const [loading, toggleLoader] = useState(false);
	const [svgContent, setSvgContent] = useState('');
	const [highlighterSize, setHighlighterSize] = useState(0);
	const [tickContainerSize, setTickContainerSize] = useState(0);
	const [sectionColor, setSectionColor] = useState('');
	const [highlighterPosition, setHighlightPosition] = useState<{
		x?: number;
		y?: number;
	}>();

	const getSeatsSelector = ({
		row,
		seatNumbers,
		section,
	}: {
		row: string;
		section: string;
		seatNumbers: string[];
	}) => {
		const sectionName = mapBroadwayInboundSectionName(section);
		if (!sectionColor)
			setSectionColor(mapBroadwayInboundSectionColors(sectionName));
		const rowName = row.toLowerCase();
		return seatNumbers
			.sort()
			.map(
				(seatNum: any) => `.seat-${sectionName}-${rowName}-${seatNum}`,
			);
	};

	const { seatCount, seatsSelector } = useMemo(() => {
		const seatCount = seatsObject
			.map(
				({ seatNumbers }: { seatNumbers: string[] }) =>
					seatNumbers.length,
			)
			.reduce((acc: number, curr: number) => acc + curr, 0);
		const seatsSelector: string[] = getSeatsSelector(seatsObject[0]);
		return { seatCount, seatsSelector };
	}, []);

	const placeTicks = () => {
		if (loading || typeof window === 'undefined' || !document) return;
		const seatmapContainer = document.querySelector('#seatmap-container');
		if (!seatmapContainer) return;
		const seatmapContainerRect = seatmapContainer.getBoundingClientRect();
		seatmapContainer.querySelectorAll('.tick-container')?.forEach(tick => {
			tick.remove();
		});
		seatsSelector.forEach(selector => {
			const seat = document
				.querySelector(selector)
				?.getBoundingClientRect();
			if (!seat) return;
			const tickElement = document.createElement('div');
			tickElement.classList.add('tick-container');
			tickElement.id = `${selector.slice(1)}-tick`;
			tickElement.style.left = `${
				seat?.left - seatmapContainerRect.left
			}px`;
			tickElement.style.top = `${seat?.top - seatmapContainerRect.top}px`;
			tickElement.innerHTML = renderToStaticMarkup(<SeatmapTickSvg />);
			seatmapContainer.appendChild(tickElement);
		});
	};

	const placeHighlighter = () => {
		if (loading || typeof window === 'undefined' || !document) return;
		const seatmapContainer = document
			.querySelector('#seatmap-container')
			?.getBoundingClientRect();
		const middleSeatPointer = (seatsSelector.length - 1) / 2;
		const middleSeat = document
			.querySelector(seatsSelector[Math.floor(middleSeatPointer)])
			?.getBoundingClientRect();
		const middleSeatTwo = document
			.querySelector(seatsSelector[Math.ceil(middleSeatPointer)])
			?.getBoundingClientRect();
		if (!seatmapContainer || !middleSeat || !middleSeatTwo) return;
		const verticalDelta =
			(isEven(seatCount)
				? middleSeat.top - middleSeatTwo.top
				: middleSeat.height) / 2;
		const horizontalDelta =
			(isEven(seatCount)
				? middleSeatTwo.right - middleSeat.left
				: middleSeat.width) / 2;
		setHighlightPosition({
			x: middleSeat.left - seatmapContainer.left + horizontalDelta,
			y: middleSeat.top + verticalDelta - seatmapContainer.top,
		});
		setHighlighterSize(
			middleSeat.width * (seatCount + (seatCount < 3 ? 8 : 6)),
		);
		setTickContainerSize(middleSeat.width);
	};

	const handleResize = () => {
		placeHighlighter();
		placeTicks();
	};

	const handleSvgFetch = async () => {
		toggleLoader(true);
		const res = await fetch(url, { credentials: 'same-origin' });
		const text = await res.text();
		setSvgContent(cleanSeatMapSvg(text));
		toggleLoader(false);
	};

	useEffect(() => {
		handleSvgFetch();
	}, []);

	useEffect(() => {
		handleResize();
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, [loading]);

	if (loading) return <InlineLoader />;

	return (
		<SeatmapContainer
			id='seatmap-container'
			$uid={uid}
			dangerouslySetInnerHTML={{ __html: svgContent }}
			$seatSelector={seatsSelector.join(',')}
			$seatsCount={seatCount}
			$highlighterPosition={highlighterPosition}
			$highlightSize={highlighterSize}
			$tickContainerSize={tickContainerSize}
			$sectionColor={sectionColor}
		/>
	);
};
