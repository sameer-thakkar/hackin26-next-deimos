import React, { useEffect, useRef, useState } from 'react';

import Conditional from 'Components/common/conditional';

import {
	AlsoKnownAsIcon,
	ArchitectureStyle,
	CalendarYear,
	FoundedByIcon,
	LocationMarker,
	UnderlineVector,
	UnescoStatusIcon,
	Users,
	WaitTimeClock,
} from 'Assets/svg/descriptors/quickInfo';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { sortPersonaTags } from 'Utils/collectionsUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import {
	StyledDesc,
	StyledHr,
	StyledInfoPointsContainer,
	StyledPersonaTag,
	StyledPersonaTagsContainer,
	StyledQuickInfo,
} from './styles';
import { type TAboutPoi } from './types';

const AboutPoiSection = ({
	description,
	personaTags = [],
	quickInfoPoints = {},
	isPopupItem = false,
}: TAboutPoi) => {
	const ref = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({ ref });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		if (!isViewedEventTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.ABOUT_POI,
			});
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, isViewedEventTracked]);

	const QUICK_INFO_LIST = [
		{
			icon: <LocationMarker />,
			heading: strings.ADDRESS,
			key: 'address',
		},
		{
			icon: <AlsoKnownAsIcon />,
			heading: strings.ALSO_KNOWN_AS,
			key: 'nickname',
		},
		{
			icon: <CalendarYear />,
			heading: strings.YEAR_OPENED,
			key: 'yearOpened',
		},
		{
			icon: <FoundedByIcon />,
			heading: strings.FOUNDED_BY,
			key: 'architectedBy',
		},
		{
			icon: <Users />,
			heading: strings.VISITORS_PER_YEAR,
			key: 'visitorsPerYear',
		},
		{
			icon: <WaitTimeClock />,
			heading: strings.EXPECTED_WAIT_TIME_STANDARD,
			key: 'standardWaitTime',
		},
		{
			icon: <UnescoStatusIcon />,
			heading: strings.UNESCO_STATUS,
			key: 'unescoYear',
		},
		{
			icon: <ArchitectureStyle />,
			heading: strings.ARCHITECTURE_STYLE,
			key: 'architecturalStyle',
		},
	];

	let finalQuickInfoPoints = { ...quickInfoPoints };
	if (finalQuickInfoPoints?.standardWaitTime) {
		const { PEAK_SEASON, OFF_PEAK_SEASON } =
			finalQuickInfoPoints.standardWaitTime;
		if (PEAK_SEASON && OFF_PEAK_SEASON) {
			finalQuickInfoPoints.standardWaitTime = strings.formatString(
				strings.PEAK_OFF_PEAK_WAIT_TIME,
				PEAK_SEASON,
				OFF_PEAK_SEASON,
			);
		} else {
			finalQuickInfoPoints.standardWaitTime = null;
		}
	}
	const quickInfoListItems = QUICK_INFO_LIST.map(
		({ icon, heading, key }) =>
			finalQuickInfoPoints[key] && (
				<StyledQuickInfo key={heading}>
					<div className='info-icon'>{icon}</div>
					<div className='info-container'>
						<div className='info-title'>{heading}</div>
						<div className='info-text'>
							{finalQuickInfoPoints[key].toString()}
						</div>
					</div>
				</StyledQuickInfo>
			),
	).filter(infoItem => !!infoItem);

	return (
		<div ref={ref}>
			<StyledDesc
				className='block'
				dangerouslySetInnerHTML={{ __html: description }}
			/>
			<Conditional if={personaTags?.length}>
				<StyledPersonaTagsContainer $isPopupItem={isPopupItem}>
					<div className='title-container'>
						<span className='title block'>{strings.GREAT_FOR}</span>
						<UnderlineVector className='underline-vector' />
					</div>

					<div className='tag-container block'>
						{personaTags?.length &&
							sortPersonaTags(personaTags)?.map(
								({ name, id }) => (
									<StyledPersonaTag
										key={id}
										className='block'
										$isPopupItem={isPopupItem}
									>
										{name}
									</StyledPersonaTag>
								),
							)}
					</div>
				</StyledPersonaTagsContainer>
			</Conditional>
			<Conditional if={quickInfoListItems?.length >= 3}>
				<StyledHr $isPopupItem={isPopupItem} />
				<StyledInfoPointsContainer $isPopupItem={isPopupItem}>
					{quickInfoListItems?.slice(0, 6)}
				</StyledInfoPointsContainer>
			</Conditional>
		</div>
	);
};

export default AboutPoiSection;
