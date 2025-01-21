import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import classNames from 'classnames';

import RouteTimeline from '@headout/aer/src/molecules/RouteTimeline';

import type { Itinerary } from 'Containers/common/Itinerary/interface';

import Conditional from 'Components/common/conditional';
import Modal from 'Components/common/modal';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { BoardingPoints } from 'Assets/svg/BoardingPoints';
import { CrossSvg } from 'Assets/svg/crossIcon';
import { BoardingPointsSvg } from 'Assets/svg/desktop/boardingPoints';
import { ChevronRightSvg } from 'Assets/svg/desktop/chevronRight';
import { Landmarks } from 'Assets/svg/landmarks';

import { trackEvent } from 'Utils/analytics';
import { formatDurationToString, getHumanReadableTime } from 'Utils/dateUtils';
import { throttle } from 'Utils/gen';
import { getDeviceType } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import HOHORouteMap from '../routeMap';
import type { TItineraryMap } from '../routeMap/types';

import {
	Button,
	Description,
	DetailsWrapper,
	ExpandableSectionWrapper,
	ModalContainer,
	PopupContainer,
	PopupContent,
	PopupHeader,
	RouteDetailsWrapper,
	SectionWrapper,
	Subtext,
	Title,
} from './styles';
import type { TRouteDetails } from './types';
import { extractStopsList, getScrollPercentage } from './utils';

const RouteDetails = (props: TRouteDetails) => {
	const { routeData, activeRouteIndex, showHoHoExperimentV2 } = props;
	const { query } = useRouter();
	const { lang } = query;
	const totalStops = routeData?.sections?.filter(
		(stop: Record<string, any>) =>
			stop?.type !== 'START_LOCATION' && stop.type !== 'END_LOCATION',
	)?.length;

	const {
		details: {
			routeName = '',
			frequency = 0,
			firstDepartureTime = '',
			lastDepartureTime = '',
			duration = {},
		} = {},
		sections: routeSectionsData = [],
		map: routeMapData = {},
	} = routeData || {};

	const startTime = getHumanReadableTime(firstDepartureTime);
	const endTime = getHumanReadableTime(lastDepartureTime);
	const timing = `${startTime} - ${endTime}`;
	const stringConnector = startTime && endTime && frequency ? '|' : '';
	const { hours, minutes } = duration || {};
	const finalDuration = formatDurationToString({
		hour: hours,
		minute: minutes,
		lang: lang as string,
	});
	const stopsList = extractStopsList({ routeSectionsData });
	const [isPopupOpen, setPopupOpen] = useState(false);
	const [slideOut, setSlideOut] = useState(false);
	const [isHeaderSticky, setIsHeaderSticky] = useState(false);

	const isDesktop =
		useSelector(state => getDeviceType(state)) === DEVICE_TYPE.DESKTOP;

	type ScrollStateT = {
		triggered: Record<number, boolean>;
	};

	const scrollRef = useRef(null);
	const THRESHOLD = [90, 75, 50, 25];
	const [scrollPercentage, setScrollPercentage] = useState(0);
	const [scrollDetails, setScrollDetails] = useState<ScrollStateT>({
		triggered: {
			25: false,
			50: false,
			75: false,
			90: false,
		},
	});

	const triggerEvent = (percentage: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.STOPS_SCROLLED,
			[ANALYTICS_PROPERTIES.PERCENTAGE_VIEWED]: percentage,
		});
	};

	useEffect(() => {
		const scrollThreshold = getScrollPercentage(scrollPercentage);
		const triggered: ScrollStateT['triggered'] = {
			...scrollDetails['triggered'],
		};

		if (scrollThreshold !== null) {
			THRESHOLD.forEach(threshold => {
				if (scrollThreshold >= threshold && !triggered[threshold]) {
					triggerEvent(threshold);
					triggered[threshold] = true;
				}
			});
			setScrollDetails({ triggered });
		}
	}, [scrollPercentage]);

	const getScrollPercent = () => {
		if (scrollRef?.current) {
			const {
				scrollTop = 0,
				scrollHeight = 0,
				clientHeight = 0,
			} = scrollRef.current;
			if (scrollTop >= 24) setIsHeaderSticky(true);
			if (scrollTop < 24) setIsHeaderSticky(false);
			const percentageScrolled =
				(scrollTop / (scrollHeight - clientHeight)) * 100;
			setScrollPercentage(percentageScrolled);
		}
	};

	const throttledScrollHandler = throttle(getScrollPercent, 200);
	const closePopupHandler = () => {
		setSlideOut(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.ITINERARY_POPUP_CLOSED,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
		});
		setTimeout(
			() => {
				setPopupOpen(false);
			},
			isDesktop ? 500 : 0,
		);
	};
	const sections = [
		<DetailsWrapper
			key='details-wrapper'
			$showHoHoExperimentV2={showHoHoExperimentV2}
		>
			<ExpandableSectionWrapper
				onClick={() => {
					setSlideOut(false);
					setPopupOpen(true);
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.ITINERARY.ITINERARY_CTA_CLICKED,
						[ANALYTICS_PROPERTIES.CTA_TYPE]: 'View More',
						[ANALYTICS_PROPERTIES.LABEL]:
							'Stops and nearby attractions',
						[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
					});
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.ITINERARY.ITINERARY_POPUP_VIEWED,
						[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
					});
				}}
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				<div>
					{showHoHoExperimentV2 ? (
						<>
							<div className='boarding-points-container'>
								<BoardingPointsSvg />
								<div>
									<Subtext
										$showHoHoExperimentV2={
											showHoHoExperimentV2
										}
									>
										{strings.formatString(
											strings.HOHO.BOARDING_POINTS,
											stopsList.length,
										)}
									</Subtext>
									<Description
										$showHoHoExperimentV2={
											showHoHoExperimentV2
										}
										$elipsis
									>
										{stopsList
											.map(({ stopName }) => stopName)
											.join(' , ')}
									</Description>
								</div>
							</div>
						</>
					) : (
						<>
							<Title $showHoHoExperimentV2={showHoHoExperimentV2}>
								{strings.HOHO.STOPS_AND_ATTRACTIONS}
							</Title>

							<Subtext
								$showHoHoExperimentV2={showHoHoExperimentV2}
							>
								{strings.formatString(
									strings.HOHO.HOP_ON_OFF_AT,
									totalStops,
								)}
							</Subtext>
						</>
					)}
				</div>
				<Button>
					<ChevronRightSvg />
				</Button>
			</ExpandableSectionWrapper>
			<div>
				<Title $showHoHoExperimentV2={showHoHoExperimentV2}>
					{showHoHoExperimentV2
						? strings.HOHO.TIMMINGS
						: strings.HOHO.TIMINGS_FREQUENCY}
				</Title>
				<Subtext $showHoHoExperimentV2={showHoHoExperimentV2}>
					{`${timing} ${stringConnector} ${
						frequency
							? strings.formatString(
									strings.HOHO.EVERY_X_MINS,
									frequency,
							  )
							: ''
					}`}
				</Subtext>
			</div>
			<Conditional if={finalDuration}>
				<div>
					<Title $showHoHoExperimentV2={showHoHoExperimentV2}>
						{strings.HOHO.TOUR_DURATION}
					</Title>
					<Subtext $showHoHoExperimentV2={showHoHoExperimentV2}>
						{finalDuration}
					</Subtext>
				</div>
			</Conditional>
		</DetailsWrapper>,
		showHoHoExperimentV2 && (
			<div className='legend'>
				<div className='legend-item'>
					<BoardingPoints />
					<div className='legend-text'>Boarding points</div>
				</div>
				<div className='legend-item'>
					<Landmarks />
					<div className='legend-text'>Landmarks</div>
				</div>
			</div>
		),
		<HOHORouteMap
			routeMapData={routeMapData as TItineraryMap}
			key={activeRouteIndex}
			routeName={routeName}
			sectionName={'Itinerary Details'}
			itinerary={routeData as Itinerary}
			showHoHoExperimentV2={showHoHoExperimentV2}
		/>,
	];
	return (
		<SectionWrapper>
			{showHoHoExperimentV2 ? sections.reverse() : sections}

			{!isDesktop ? (
				<Conditional if={isPopupOpen}>
					<PopupContainer $isHeaderSticky={isHeaderSticky}>
						<SlideUpPopup
							heading={`${routeName} : ${strings.HOHO.STOPS_AND_ATTRACTIONS}`}
							onClose={closePopupHandler}
							popupHeight='85vh'
						>
							<RouteDetailsWrapper
								ref={scrollRef}
								onScroll={throttledScrollHandler}
							>
								<RouteTimeline
									stopsList={stopsList}
									linkLabel={strings.HOHO.VIEW_LOCATION}
								/>
							</RouteDetailsWrapper>
						</SlideUpPopup>
					</PopupContainer>
				</Conditional>
			) : (
				<ModalContainer>
					<Modal
						open={isPopupOpen}
						containerClassName={'route-details-modal-container'}
						contentClassName={classNames(
							'route-details-content-wrapper',
							slideOut ? 'slide-out' : '',
						)}
						onRequestClose={closePopupHandler}
					>
						<PopupHeader $isHeaderSticky={isHeaderSticky}>
							<h3>{`${routeName} : ${strings.HOHO.STOPS_AND_ATTRACTIONS}`}</h3>
							<CrossSvg
								onClick={closePopupHandler}
								onAnimationEnd={closePopupHandler}
							/>
						</PopupHeader>
						<PopupContent>
							<RouteDetailsWrapper
								ref={scrollRef}
								onScroll={throttledScrollHandler}
								onClick={e => e.stopPropagation()}
							>
								<RouteTimeline
									stopsList={stopsList}
									linkLabel={strings.HOHO.VIEW_LOCATION}
								/>
							</RouteDetailsWrapper>
							<HOHORouteMap
								routeMapData={routeMapData as TItineraryMap}
								key={activeRouteIndex}
								routeName={routeName}
								sectionName={'Nearby Attractions'}
								itinerary={routeData as Itinerary}
							/>
						</PopupContent>
					</Modal>
				</ModalContainer>
			)}
		</SectionWrapper>
	);
};

export default RouteDetails;
