import React, { useEffect, useRef, useState } from 'react';

import { Icon } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Location from '@headout/onix/web/ui/stroke/Location';
import AlsoKnownAs from '@headout/onix/web/ui/stroke/miscellaneous/AlsoKnownAs';
import ArchitectureStyle from '@headout/onix/web/ui/stroke/miscellaneous/ArchitectureStyle';
import FoundedBy from '@headout/onix/web/ui/stroke/miscellaneous/FoundedBy';
import TimeFast from '@headout/onix/web/ui/stroke/miscellaneous/TimeFast';
import UnescoStatus from '@headout/onix/web/ui/stroke/miscellaneous/UnescoStatus';
import Users from '@headout/onix/web/ui/stroke/Users';

import Conditional from 'Components/common/conditional';

import { UnderlineVector } from 'Assets/svg/descriptors/quickInfo';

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
			icon: <Icon svg={Location} />,
			heading: strings.ADDRESS,
			key: 'address',
		},
		{
			icon: <Icon svg={AlsoKnownAs} />,
			heading: strings.ALSO_KNOWN_AS,
			key: 'nickname',
		},
		{
			icon: <Icon svg={Calendar} />,
			heading: strings.YEAR_OPENED,
			key: 'yearOpened',
		},
		{
			icon: <Icon svg={FoundedBy} />,
			heading: strings.FOUNDED_BY,
			key: 'architectedBy',
		},
		{
			icon: <Icon svg={Users} />,
			heading: strings.VISITORS_PER_YEAR,
			key: 'visitorsPerYear',
		},
		{
			icon: <Icon svg={TimeFast} />,
			heading: strings.EXPECTED_WAIT_TIME_STANDARD,
			key: 'standardWaitTime',
		},
		{
			icon: <Icon svg={UnescoStatus} />,
			heading: strings.UNESCO_STATUS,
			key: 'unescoYear',
		},
		{
			icon: <Icon svg={ArchitectureStyle} />,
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
