import React, { useEffect, useRef } from 'react';
import { TransformComponent } from 'react-zoom-pan-pinch';

import type { SeatmapProps } from 'Containers/common/reservationSeatmap/interface';
import { SeatmapContainer } from 'Containers/common/reservationSeatmap/style';
import { ZoomControlPanelComponent } from 'Containers/common/reservationSeatmap/zoomControlPanel';

import Conditional from 'Components/common/conditional';

export const Seatmap = ({
	uid,
	seatmapContainerRef,
	svgContent,
	seatsSelector,
	seatCount,
	highlighterPosition,
	highlighterSize,
	tickContainerSize,
	sectionColor,
	minimapVisible,
	showZoomControls,
	showMinimap,
	zoomOut,
	toggleMinimap,
	isDesktop,
	autoZoom,
	zoomToElement,
	fallBackSelector,
	trackZoom,
}: SeatmapProps) => {
	const timeoutRef = useRef<NodeJS.Timeout>();
	const zoomToHighLighter = () => {
		trackZoom();
		toggleMinimap(true);
		const length = seatsSelector.length - 1;
		const selectorPresent = Boolean(
			seatmapContainerRef.current?.querySelector(
				seatsSelector[Math.round(length / 2)],
			),
		);
		const middleTickSelector = selectorPresent
			? seatsSelector[Math.round(length / 2)]
			: fallBackSelector[Math.round(length / 2)];
		zoomToElement(`${middleTickSelector?.substring?.(1)}-tick`);
	};

	useEffect(() => {
		if (autoZoom) {
			trackZoom();
			timeoutRef.current = setTimeout(() => zoomToHighLighter(), 1500);
		}
		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, []);

	const seatmapElement = (
		<SeatmapContainer
			ref={seatmapContainerRef}
			$uid={uid}
			id='seatmap-container'
			dangerouslySetInnerHTML={{
				__html: svgContent,
			}}
			$seatSelector={[...seatsSelector, ...fallBackSelector].join(',')}
			$seatsCount={seatCount}
			$highlighterPosition={highlighterPosition}
			$highlightSize={highlighterSize}
			$tickContainerSize={tickContainerSize}
			$sectionColor={sectionColor}
			onDoubleClick={zoomToHighLighter}
			// This is done to disable the animation when the user is zoomed in as if the highlighter animatinon plays while the user is zoomed in in safari browser the svg completely goes blurry
			$pulsateHighlighter={!minimapVisible}
		/>
	);
	return (
		<>
			<Conditional if={showZoomControls}>
				<ZoomControlPanelComponent
					minimapVisible={minimapVisible}
					showMinimap={showMinimap}
					isDesktop={isDesktop}
					seatmapElement={seatmapElement}
					onZoomIn={zoomToHighLighter}
					onZoomOut={() => {
						trackZoom();
						zoomOut(2);
						toggleMinimap(false);
					}}
				/>
			</Conditional>
			<TransformComponent
				wrapperStyle={{
					width: '100%',
					height: '100%',
					overflow: 'visible',
				}}
				contentStyle={{
					width: '100%',
					height: '100%',
					transform: 'translateZ(0)',
					WebkitFontSmoothing: 'subpixel-antialiased',
					backfaceVisibility: 'hidden',
				}}
			>
				{seatmapElement}
			</TransformComponent>
		</>
	);
};
