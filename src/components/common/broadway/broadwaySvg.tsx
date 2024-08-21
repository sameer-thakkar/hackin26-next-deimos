import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

import { SeatingChartWrapper } from './styles';

type BroadwaySvgProps = {
	selectedTourId: string;
	svgData: string;
	pricing: any;
	selectedTourDate: string;
	tgid: string;
	allTours: any[];
	slotClickHandler: (tour: any) => void;
	hoveredTour?: any;
	setHoveredTour?: any;
};

const BroadwaySvg: React.FC<BroadwaySvgProps> = ({
	selectedTourId,
	selectedTourDate,
	pricing,
	setHoveredTour,
	hoveredTour,
	slotClickHandler,
	tgid,
	svgData,
}) => {
	const svgContainer = useRef<HTMLDivElement>(null);

	const [showShadow, setShowShadow] = useState(false);
	const [showSvg, toggleSvg] = useState(false);

	const isDesktop = PlatformUtils.isDesktop();

	const availableTours = useMemo((): Set<number> => {
		if (!pricing?.availabilities) return new Set();
		const allAvailableTours = pricing.availabilities.filter(
			(tour: any) => tour?.startDate === selectedTourDate,
		);
		return new Set(allAvailableTours.map((tour: any) => tour.tourId));
	}, [pricing, selectedTourDate]);

	const handleMouseEvents = useCallback(
		(e: Event) => {
			e.stopPropagation();
			const target = e.target as HTMLElement;
			const eventType = e.type;
			const elementTourId = target.getAttribute('class') as string;

			const allActivePolygons =
				svgContainer?.current?.querySelectorAll<SVGPolygonElement>(
					`[class="${selectedTourId}"]`,
				);

			if (
				hoveredTour &&
				Number(hoveredTour) === Number(elementTourId) &&
				target.tagName === 'polygon' &&
				target.getAttribute('id') !== 'active-section'
			) {
				const allPollygons =
					svgContainer?.current?.querySelectorAll<SVGPolygonElement>(
						`[class="${elementTourId}"]`,
					);

				allPollygons?.forEach((polygonElement: any) => {
					polygonElement.setAttribute('id', 'transparent-section');
				});
			}

			if (eventType === 'mouseenter') {
				if (!isNaN(Number(elementTourId))) {
					setHoveredTour(Number(elementTourId));
					if (isDesktop) {
						trackEvent({
							eventName: 'Section Hovered',
							'Hovered On': 'SVG',
							'Seat Section':
								pricing?.tourMap[elementTourId][0]?.name ?? '',
						});
					}
				} else {
					setHoveredTour(null);
				}
			} else if (eventType === 'mouseleave') {
				setHoveredTour(null);
				allActivePolygons?.forEach((polygonElement: any) => {
					polygonElement.setAttribute('id', 'active-section');
				});
			}
		},
		[setHoveredTour, hoveredTour, selectedTourId, pricing],
	);

	const handleClick = useCallback(
		(e: Event) => {
			const target = e.target as HTMLElement;
			const elementTourId = target.getAttribute('class') as string;
			if (availableTours.has(Number(elementTourId))) {
				const tour = pricing.tourMap[elementTourId][0];
				slotClickHandler(tour);
				setHoveredTour(null);
				trackEvent({
					eventName: 'Broadway Section Selected',
					'Tour ID': selectedTourId,
					'Seat Section': tour.name,
					'Selected On': 'SVG',
				});
			}
		},
		[pricing, slotClickHandler, availableTours, setHoveredTour],
	);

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
				polygon.setAttribute('id', 'active-section');
			} else if (shouldClearFill) {
				polygon.setAttribute('id', 'transparent-section');
			}
		},
		[],
	);

	// adds color only to the polygons which are available
	const handleHoveredSection = useCallback(
		(
			activePolygons: NodeListOf<SVGPolygonElement>,
			availableTours: Set<number>,
			hoveredTour: string | null,
		) => {
			if (hoveredTour && availableTours.has(Number(hoveredTour))) {
				activePolygons.forEach(target => {
					target.setAttribute('id', 'hovered-section');
				});
			}
		},
		[],
	);

	const handleSvgPosition = useCallback(() => {
		const allTourItems = document.querySelectorAll('.broadway-tour-item');
		const header = document.getElementById('checkout-header');
		const headerHeight = header?.getBoundingClientRect()?.bottom as any;

		const firstTour = allTourItems[0];
		const firstTourTop = firstTour?.getBoundingClientRect()?.top;

		if (firstTourTop > headerHeight + 16) {
			(svgContainer.current as any).style.top = `${firstTourTop}px`;
		}
	}, []);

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
	}, [selectedTourId, svgData, setPolygonAttributes]);

	// runs when a new polygon is hovered
	useEffect(() => {
		const container = svgContainer.current;
		if (!container) return;

		const allPolygons =
			container.querySelectorAll<SVGPolygonElement>('polygon');
		const activePolygons = container.querySelectorAll<SVGPolygonElement>(
			`[class="${hoveredTour}"]`,
		);

		const priority =
			activePolygons[0]?.getAttribute('data-priority') || '0';

		allPolygons.forEach(polygon =>
			setPolygonAttributes(
				polygon,
				selectedTourId,
				hoveredTour,
				priority,
			),
		);

		handleHoveredSection(activePolygons, availableTours, hoveredTour);
	}, [
		hoveredTour,
		svgContainer,
		availableTours,
		selectedTourId,
		handleHoveredSection,
		setPolygonAttributes,
	]);

	// adds event listeners to all polygons
	useEffect(() => {
		const container = svgContainer.current;
		if (!container || !showSvg) return;

		const polygons =
			container.querySelectorAll<SVGPolygonElement>('polygon');

		polygons.forEach(polygon => {
			polygon.addEventListener('mouseenter', handleMouseEvents, true);
			polygon.addEventListener('mouseleave', handleMouseEvents, true);
			polygon.addEventListener('click', handleClick, true);
		});

		return () => {
			polygons.forEach(polygon => {
				polygon.removeEventListener(
					'mouseenter',
					handleMouseEvents,
					true,
				);
				polygon.removeEventListener(
					'mouseleave',
					handleMouseEvents,
					true,
				);
				polygon.removeEventListener('click', handleClick, true);
			});
		};
	}, [handleMouseEvents, handleClick, showSvg]);

	// handles shadow and position of the container
	useEffect(() => {
		if (!svgContainer.current || !svgData) return;

		setTimeout(() => {
			handleSvgPosition();
			toggleSvg(true);
		}, 10);

		const handleScroll = () => {
			if (isDesktop) {
				handleSvgPosition();
			} else {
				const header = document.querySelector('.booking-flow-header');
				const headerHeight = header?.getBoundingClientRect()
					?.bottom as any;

				(svgContainer.current as any).style.top = `${headerHeight}px`;

				if (
					(svgContainer.current as any).getBoundingClientRect().top <
					headerHeight + 1
				) {
					setShowShadow(true);
				} else {
					setShowShadow(false);
				}
			}
		};

		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, [svgContainer, svgData, handleSvgPosition]);

	useEffect(() => {
		if (svgData) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
				'Experiment Name': EXPERIMENT_NAMES.BROADWAY_SVG_EXPERIMENT,
			});
		}
	}, [svgData]);

	return (
		<Conditional if={tgid}>
			<SeatingChartWrapper
				dangerouslySetInnerHTML={{
					__html: isDesktop
						? showSvg
							? svgData
							: "<div class='loader'></div>"
						: svgData,
				}}
				$showSvg={showSvg}
				ref={svgContainer}
				$showShadow={showShadow}
				$isDesktop={isDesktop}
			/>
		</Conditional>
	);
};

export default BroadwaySvg;
