import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';

import AttractionsCarousel from 'Containers/common/hohoExperiencePage/AttractionsCarousel';
import { SectionHeading } from 'Containers/common/hohoExperiencePage/AttractionsCarousel/styles';
import RouteDetails from 'Containers/common/hohoExperiencePage/routeDetails';
import { TItinerary } from 'Containers/common/hohoExperiencePage/routeDetails/types';
import RouteTabs from 'Containers/common/hohoExperiencePage/routesTabs';

import Conditional from 'Components/common/conditional';

import { getItineraries } from 'Utils/stateUtils';

const RoutesSection = () => {
	const { query } = useRouter();
	const { id } = query;
	const [activeRouteIndex, setActiveRouteIndex] = useState(0);
	const { itineraries: routes } = useSelector(
		state => getItineraries(state, id) ?? {},
	);

	const routesTabsArray = routes?.map((route: Record<string, any>) => {
		const { id: itineraryId, details: { routeName = '' } = {} } =
			route || {};
		return {
			body: (
				<RouteDetails
					routeData={route as TItinerary}
					activeRouteIndex={activeRouteIndex}
				/>
			),
			header: routeName,
			id: itineraryId,
		};
	});

	return (
		<Conditional if={routes?.length}>
			<div id='Routes & Schedules'>
				<AttractionsCarousel
					routeSectionsData={routes?.[activeRouteIndex]?.sections}
					index={activeRouteIndex}
				/>
				<SectionHeading>
					{strings.HOHO.ROUTES_SCHEDULES}

					<Conditional if={routesTabsArray?.length === 1}>
						{': '} {routesTabsArray?.[0]?.header}
					</Conditional>
				</SectionHeading>
				<RouteTabs
					tabs={routesTabsArray}
					setActiveIndex={setActiveRouteIndex}
				/>
			</div>
		</Conditional>
	);
};

export default RoutesSection;
