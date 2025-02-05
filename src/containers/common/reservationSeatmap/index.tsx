import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TransformWrapper } from 'react-zoom-pan-pinch';
import DOMPurify from 'dompurify';

import type {
	getterProps,
	ReservationSeatmapProps,
} from 'Containers/common/reservationSeatmap/interface';
import { Seatmap } from 'Containers/common/reservationSeatmap/seatmap';

import { InlineLoader } from 'Components/common/seatmapSelectPage/timeSelection/styles';

import { SeatmapTickSvg } from 'Assets/svg/selectScreen';

import { trackEvent } from 'Utils/analytics';
import {
	mapBroadwayInboundSectionColors,
	mapBroadwayInboundSectionName,
} from 'Utils/bookingFlowUtils';
import { debounce, isEven } from 'Utils/gen';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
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
				if (sectionName === broadwaySectionNames.MMEZ) {
					fallBackSelector.push(
						`.seat-${broadwaySectionNames.RMEZ}-${rowName}-${seatNum}`,
					);
				}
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

	const getBoundingRects = ({ selector, idx }: getterProps) =>
		seatmapContainerRef.current
			?.querySelector(selector)
			?.getBoundingClientRect() ||
		seatmapContainerRef.current
			?.querySelector(fallBackSelector[idx])
			?.getBoundingClientRect();

	const getSVGPositionAttributes = ({ selector, idx }: getterProps) => {
		const seatRef =
			seatmapContainerRef.current?.querySelector(selector) ||
			seatmapContainerRef.current?.querySelector(fallBackSelector[idx]);
		return {
			cx: parseFloat(seatRef?.getAttribute('cx') ?? ''),
			cy: parseFloat(seatRef?.getAttribute('cy') ?? ''),
			r: parseFloat(seatRef?.getAttribute('r') ?? ''),
			seatRef,
		};
	};

	const placeTicks = () => {
		const seatmapSvgContainer =
			seatmapContainerRef.current?.querySelector('svg');
		if (typeof window === 'undefined' || !seatmapSvgContainer) return;

		seatsSelector.forEach((selector, idx) => {
			const { cx, cy, r, seatRef } = getSVGPositionAttributes({
				selector,
				idx,
			});
			if (!cx || !cy || !r) return;
			const tickContainerElement = document.createElementNS(
				'http://www.w3.org/2000/svg',
				'g',
			);
			tickContainerElement.setAttribute(
				'transform',
				`translate(${cx - r}, ${cy - r})`,
			);
			tickContainerElement.innerHTML = renderToStaticMarkup(
				<SeatmapTickSvg
					width={2 * r}
					height={2 * r}
					id={seatRef?.classList.value}
				/>,
			);
			seatRef?.replaceWith(tickContainerElement);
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

	const trackZoom = debounce(
		() =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.ZOOMED,
				[ANALYTICS_PROPERTIES.TGID]: id,
			}),
		1000,
	);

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
					trackZoom();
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
							fallBackSelector={fallBackSelector}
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
							trackZoom={trackZoom}
						/>
					);
				}}
			</TransformWrapper>
		</>
	);
};
