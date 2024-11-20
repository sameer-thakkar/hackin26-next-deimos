import { useCallback, useEffect, useRef } from 'react';

import { css } from '@headout/pixie/css';

type BroadwaySvgProps = {
	selectedTourId: string;
	svgData: string;
	isSoldOut: boolean;
	isInBookingItineraryCard?: boolean;
};

const SeatingChartWrapper = css({
	width: '7.5rem',
	height: '7.125rem',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,

	'&[id="custom-dimensions"]': {
		height: '72px',
		width: '76px',
	},

	'& svg': {
		height: '100% !important',
		width: '100%',
		borderRadius: '8px',
		background: 'semantic.surface.light.grey.2',

		'& #active-section': {
			fill: `semantic.cta.primary !important`,
		},

		'& #disabled-section': {
			fill: `semantic.text.disabled !important`,
		},

		'& #transparent-section': {
			fill: 'transparent !important',
		},
	},
});

export const BroadwayMinimap: React.FC<BroadwaySvgProps> = ({
	selectedTourId,
	svgData,
	isSoldOut,
	isInBookingItineraryCard,
}) => {
	const svgContainer = useRef<HTMLDivElement>(null);

	const setPolygonAttributes = useCallback(
		(
			polygon: SVGPolygonElement,
			selectedTourId: string | null,
			hoveredTour: string | null,
			priority: string,
		) => {
			const polygonClass = polygon.getAttribute('class');
			const polygonPriority =
				polygon.getAttribute('data-priority') || '0';

			const isDifferentTour =
				Number(polygonClass) !== Number(selectedTourId);
			const hasHigherOrEqualPriority =
				Number(polygonPriority) >= Number(priority);
			const isPriorityPositive = Number(priority) > 0;
			const isNoHoveredTour = hoveredTour === null;

			const shouldClearFill =
				(isDifferentTour &&
					hasHigherOrEqualPriority &&
					isPriorityPositive) ||
				(isNoHoveredTour && hasHigherOrEqualPriority) ||
				(isDifferentTour &&
					polygon.getAttribute('id') === 'active-section');

			if (polygonClass == selectedTourId) {
				!isSoldOut
					? polygon.setAttribute('id', 'active-section')
					: polygon.setAttribute('id', 'disabled-section');
			} else if (shouldClearFill) {
				polygon.setAttribute('id', 'transparent-section');
			}
		},
		[isSoldOut],
	);

	useEffect(() => {
		// runs when a new tourId is selected
		const container = svgContainer.current;
		if (!container || !selectedTourId || !svgData) return;

		const activePolygons = container.querySelectorAll<SVGPolygonElement>(
			`[class="${selectedTourId}"]`,
		);

		if (activePolygons.length === 0) return;

		const priority = activePolygons[0].getAttribute('data-priority') || '0';

		const polygons =
			container.querySelectorAll<SVGPolygonElement>('polygon');

		polygons.forEach(polygon =>
			setPolygonAttributes(polygon, selectedTourId, null, priority),
		);
	}, [selectedTourId, svgData, setPolygonAttributes, isSoldOut]);

	return (
		<div
			className={SeatingChartWrapper}
			id={isInBookingItineraryCard ? 'custom-dimensions' : ''}
			dangerouslySetInnerHTML={{
				__html: svgData,
			}}
			ref={svgContainer}
		/>
	);
};
