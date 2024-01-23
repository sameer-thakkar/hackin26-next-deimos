import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TransformWrapper } from 'react-zoom-pan-pinch';
import DOMPurify from 'dompurify';

import { ReservationSeatmapProps } from 'Containers/common/reservationSeatmap/interface';
import { Seatmap } from 'Containers/common/reservationSeatmap/seatmap';

import { InlineLoader } from 'Components/common/seatmapSelectPage/timeSelection/styles';

import { SeatmapTickSvg } from 'Assets/svg/selectScreen';

import {
	mapBroadwayInboundSectionColors,
	mapBroadwayInboundSectionName,
} from 'Utils/bookingFlowUtils';
import { isEven } from 'Utils/gen';

import { broadwaySectionNames } from 'Constants/constants';

export const ReservationSeatmap = ({
	id,
	seatsObject,
	disablePan = false,
	disableZoomInteractions = false,
	showZoomControls = true,
	minScale = 1,
	maxScale = 3,
	autoZoom = false,
	setIsPanning,
	showMinimap = false,
	isDesktop,
}: ReservationSeatmapProps) => {
	const seatmapContainerRef = useRef<HTMLDivElement | null>(null);
	const uid = '-' + Math.ceil(Math.random() * 10000).toString();

	const url = `https://cdn-s3.headout.com/lofi-seatmaps/${id}.svg?fslkdfs`;
	const [loading, toggleLoader] = useState(false);
	const [svgContent, setSvgContent] = useState('');
	const [highlighterSize, setHighlighterSize] = useState(0);
	const [tickContainerSize, setTickContainerSize] = useState(0);
	const [sectionColor, setSectionColor] = useState('');
	const [minimapVisible, toggleMinimap] = useState(false);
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
		const fallBackSelector: string[] = [];
		if (!sectionColor)
			setSectionColor(mapBroadwayInboundSectionColors(sectionName));
		const rowName = row.toLowerCase();
		const seatsSelector = seatNumbers
			.sort((a: string, b: string) => parseInt(a) - parseInt(b))
			.map((seatNum: any) => {
				if (
					sectionName === broadwaySectionNames.FMEZ ||
					sectionName === broadwaySectionNames.RMEZ
				)
					fallBackSelector.push(
						`.seat-${broadwaySectionNames.MEZ}-${rowName}-${seatNum}`,
					);
				return `.seat-${sectionName}-${rowName}-${seatNum}`;
			});
		return { seatsSelector, fallBackSelector };
	};

	const { seatCount, seatsSelector, fallBackSelector } = useMemo(() => {
		const seatCount = seatsObject
			.map(
				({ seatNumbers }: { seatNumbers: string[] }) =>
					seatNumbers.length,
			)
			.reduce((acc: number, curr: number) => acc + curr, 0);
		const { seatsSelector, fallBackSelector } = getSeatsSelector(
			seatsObject[0],
		);
		return { seatCount, seatsSelector, fallBackSelector };
	}, []);

	const getBoundingRects = ({
		selector,
		idx,
	}: {
		selector: string;
		idx: number;
	}) =>
		seatmapContainerRef.current
			?.querySelector(selector)
			?.getBoundingClientRect() ||
		seatmapContainerRef.current
			?.querySelector(fallBackSelector[idx])
			?.getBoundingClientRect();

	const placeTicks = () => {
		const seatmapContainer = seatmapContainerRef.current;
		if (typeof window === 'undefined' || !seatmapContainer) return;
		if (!seatmapContainer) return;
		const seatmapContainerRect = seatmapContainer.getBoundingClientRect();
		seatmapContainer.querySelectorAll('.tick-container')?.forEach(tick => {
			tick.remove();
		});
		seatsSelector.forEach((selector, idx) => {
			const seat = getBoundingRects({ selector, idx });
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
		if (typeof window === 'undefined' || !seatmapContainerRef.current)
			return;
		const seatmapContainer =
			seatmapContainerRef.current?.getBoundingClientRect();
		const middleSeatPointer = (seatsSelector.length - 1) / 2;
		const middleSeat = getBoundingRects({
			selector: seatsSelector[Math.floor(middleSeatPointer)],
			idx: Math.floor(middleSeatPointer),
		});
		const middleSeatTwo = getBoundingRects({
			selector: seatsSelector[Math.ceil(middleSeatPointer)],
			idx: Math.ceil(middleSeatPointer),
		});
		if (!seatmapContainer || !middleSeat || !middleSeatTwo) return;
		const verticalDelta =
			(isEven(seatCount)
				? middleSeat.top - middleSeatTwo.top + middleSeat.height / 2
				: middleSeat.height) / 2;
		const horizontalDelta =
			(isEven(seatCount)
				? middleSeatTwo.right - middleSeat.left
				: middleSeat.width) / 2;
		const highlighterPosition = {
			x: middleSeat.left - seatmapContainer.left + horizontalDelta,
			y: middleSeat.top + verticalDelta - seatmapContainer.top,
		};
		setHighlightPosition(highlighterPosition);
		setHighlighterSize(
			middleSeat.width * (seatCount + (seatCount < 3 ? 8 : 6)),
		);
		setTickContainerSize(middleSeat.width);
	};

	const handleResize = () => {
		placeHighlighter();
		placeTicks();
	};

	const handleSvgFetch = useCallback(async () => {
		toggleLoader(true);
		const res = await fetch(url, { credentials: 'same-origin' });
		const svgHtmlString = await res.text();
		setSvgContent(DOMPurify.sanitize(svgHtmlString));
		toggleLoader(false);
	}, [url]);

	useEffect(() => {
		handleSvgFetch();
	}, []);

	useEffect(() => {
		if (loading || !seatmapContainerRef || !seatmapContainerRef.current)
			return;
		handleResize();
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, [loading]);

	if (loading) return <InlineLoader />;

	return (
		<>
			<TransformWrapper
				centerOnInit
				centerZoomedOut
				initialScale={minScale}
				minScale={minScale}
				maxScale={maxScale}
				disabled={disableZoomInteractions}
				doubleClick={{ disabled: true }}
				wheel={{ step: 1, smoothStep: 0.006 }}
				pinch={{ step: 2 }}
				panning={{ velocityDisabled: true, disabled: disablePan }}
				onPanningStart={() => {
					setIsPanning?.(true);
				}}
				onPanningStop={() => {
					setTimeout(() => setIsPanning && setIsPanning(false), 1);
				}}
				onZoom={ref => {
					const scale = ref.state.scale;
					if (scale > minScale) return toggleMinimap(true);
					toggleMinimap(false);
				}}
			>
				{({ zoomOut, zoomToElement }) => {
					return (
						<Seatmap
							zoomToElement={zoomToElement}
							autoZoom={autoZoom}
							isDesktop={isDesktop}
							uid={uid}
							seatmapContainerRef={seatmapContainerRef}
							svgContent={svgContent}
							seatsSelector={seatsSelector}
							seatCount={seatCount}
							highlighterPosition={highlighterPosition}
							highlighterSize={highlighterSize}
							tickContainerSize={tickContainerSize}
							sectionColor={sectionColor}
							minimapVisible={minimapVisible}
							showZoomControls={showZoomControls}
							showMinimap={showMinimap}
							toggleMinimap={toggleMinimap}
							zoomOut={zoomOut}
						/>
					);
				}}
			</TransformWrapper>
		</>
	);
};
