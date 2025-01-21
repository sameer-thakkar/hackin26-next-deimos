import { useEffect } from 'react';

import RouteMap from 'Containers/common/Itinerary/Map';
import type {
	TOnClickTrackEvent,
	TOnZoomTrackEvent,
} from 'Containers/common/Itinerary/Map/interface';

import { BoardingPoints } from 'Assets/svg/BoardingPoints';
import { Landmarks } from 'Assets/svg/landmarks';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { MapContainer } from './styles';
import type { TRouteMap } from './types';

const HOHORouteMap = (props: TRouteMap) => {
	const {
		routeMapData,
		routeName,
		sectionName,
		itinerary,
		showHoHoExperimentV2,
	} = props;

	const { itineraryRoute: { polyline = '' } = {} } = routeMapData || {};

	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.MAP_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
		});
	}, [routeName, sectionName]);

	const handleClickEvent = ({
		type,
		stopName,
		stopNumber,
	}: TOnClickTrackEvent) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.MAP_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
			[ANALYTICS_PROPERTIES.CLICK_TYPE]: type,
			[ANALYTICS_PROPERTIES.STOP_NAME]: stopName,
			[ANALYTICS_PROPERTIES.STOP_NUMBER]: stopNumber,
		});
	};

	const handleZoomEvent = ({ zoomType }: TOnZoomTrackEvent) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.ITINERARY.MAP_ZOOMED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.ITINERARY_NAME]: routeName,
			[ANALYTICS_PROPERTIES.ZOOM_TYPE]: zoomType,
		});
	};

	if (!polyline) return <MapContainer />;
	return (
		<MapContainer key={polyline}>
			<RouteMap
				itinerary={itinerary}
				showRoutesTimeline={false}
				onClickTrackEvent={handleClickEvent}
				onZoomTrackEvent={handleZoomEvent}
			/>
		</MapContainer>
	);
};

export default HOHORouteMap;
