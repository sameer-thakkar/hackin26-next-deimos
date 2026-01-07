import React, { useMemo } from 'react';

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
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { UnderlineVector } from 'Assets/svg/descriptors/quickInfo';

import { trackSectionViews } from 'Utils/analytics';
import { sortPersonaTags } from 'Utils/collectionsUtils';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';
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
	showHeading = true,
	poiName,
}: TAboutPoi) => {
	const trackAboutPoiView = useMemo(
		() =>
			trackSectionViews(
				ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				COLLECTION_PAGE.ABOUT_POI,
			),
		[],
	);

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

	const isHeadingVisible = showHeading && poiName;

	return (
		<TrackScrollIntoView
			callback={!isHeadingVisible ? trackAboutPoiView : undefined}
		>
			<>
				<Conditional if={isHeadingVisible}>
					<FeedSectionHeader
						title={strings.formatString(
							strings.ABOUT_POI_NAME,
							poiName ?? '',
						)}
						headingType={'h2'}
						onScrollIntoView={trackAboutPoiView}
					/>
				</Conditional>
				<div>
					<StyledDesc
						className='block'
						dangerouslySetInnerHTML={{ __html: description }}
					/>
					<Conditional if={personaTags?.length}>
						<StyledPersonaTagsContainer $isPopupItem={isPopupItem}>
							<div className='title-container'>
								<span className='title block'>
									{strings.GREAT_FOR}
								</span>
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
			</>
		</TrackScrollIntoView>
	);
};

export default AboutPoiSection;
