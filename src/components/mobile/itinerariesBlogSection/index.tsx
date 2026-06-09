import React, { useCallback } from 'react';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import { ItineraryBlogCard } from '@headout/espeon/components/ItineraryBlogCard';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';

import {
	ITINERARY_BLOGS_CARD_STYLES,
	LANGUAGES_WITH_DAY_PLAN,
	MIN_ITINERARIES_REQUIRED_TO_SHOW_SECTION,
} from './constants';
import {
	itinerariesBlogCardContainerStyles,
	pageSectionContentOverrideStyles,
	pageSectionRootOverrideStyles,
} from './styles';

type TProps = {
	onScrollIntoView: () => void;
	sectionTitle: string;
};

const ItinerariesBlogSection = ({ onScrollIntoView, sectionTitle }: TProps) => {
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const currentLang = useAppSelector(getCurrentLanguageCode);
	const cityBlogs = useZStore(state => state.itineraries[currentCityCode]);

	const handleClick = useCallback(
		(url: string, daysCount: number, index: number) => {
			window.open(url, '_blank', 'noopener noreferrer');
			trackEvent({
				eventName: ANALYTICS_EVENTS.ITINERARY_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.SECTION]:
					CITY_PAGE.MOST_LOVED_ITINERARIES,
				[ANALYTICS_PROPERTIES.CITY]: currentCityCode,
				[ANALYTICS_PROPERTIES.ITINERARY_NAME]: daysCount + ' Day Plan',
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			});
		},
		[currentCityCode],
	);

	const handleBlogCardClick = useCallback(
		(cardStyles: { daysCount: number }, index: number) => {
			handleClick(
				cityBlogs[cardStyles.daysCount],
				cardStyles.daysCount,
				index,
			);
		},
		[handleClick, cityBlogs],
	);

	if (
		!cityBlogs ||
		Object.keys(cityBlogs).length < MIN_ITINERARIES_REQUIRED_TO_SHOW_SECTION
	) {
		return null;
	}

	return (
		<PageSection
			trackingContext={{ onSectionViewed: onScrollIntoView }}
			title={sectionTitle}
			overrideStyles={{
				root: pageSectionRootOverrideStyles,
				content: pageSectionContentOverrideStyles,
			}}
			data-qa-marker='qaid-most-loved-itineraries-section'
			data-qa-marker-title-container='qaid-most-loved-itineraries-section-title-container'
			data-qa-marker-title='qaid-heading-2'
		>
			<div className={itinerariesBlogCardContainerStyles}>
				{ITINERARY_BLOGS_CARD_STYLES.map((cardStyles, index) => {
					if (!cityBlogs[cardStyles.daysCount]) return null;
					const dayPlanText = LANGUAGES_WITH_DAY_PLAN.includes(
						currentLang,
					)
						? intl.t('DAY_PLAN')
						: cardStyles.daysCount === 1
						? intl.t('DAY')
						: intl.t('DAYS');
					return (
						<ItineraryBlogCard
							key={cardStyles.daysCount}
							title={String(cardStyles.daysCount).padStart(
								2,
								'0',
							)}
							subtitle={dayPlanText}
							variant={cardStyles.variant}
							onClick={() =>
								handleBlogCardClick(cardStyles, index)
							}
						/>
					);
				})}
			</div>
		</PageSection>
	);
};

export default ItinerariesBlogSection;
