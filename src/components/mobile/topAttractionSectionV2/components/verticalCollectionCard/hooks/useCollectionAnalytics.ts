import { trackEvent } from 'Utils/analytics';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

export const useCollectionAnalytics = ({
	index,
	parentIdentifier,
	sectionDataPayload = {},
	collectionId,
	displayName,
	cityCode,
}: {
	index: number;
	parentIdentifier: string | undefined;
	sectionDataPayload: Record<string, any>;
	collectionId: string;
	displayName: string;
	cityCode: string;
}) => {
	const basePayload = {
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
		[ANALYTICS_PROPERTIES.CITY]: cityCode,
		[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Vertical Collection Card',
		...(index !== undefined && { [ANALYTICS_PROPERTIES.RANKING]: index }),
		...(parentIdentifier
			? {
					[ANALYTICS_PROPERTIES.SECTION]:
						getHumanReadableStringFromSanitizedIdentifier(
							parentIdentifier,
						),
			  }
			: {}),
		...sectionDataPayload,
	};

	const trackAnalytics = (eventName: string) => {
		trackEvent({ eventName, ...basePayload });
	};

	return {
		trackSeeAllExperiences: () =>
			trackAnalytics(ANALYTICS_EVENTS.SEE_ALL_EXPERIENCES_CTA_CLICKED),
		trackCardClick: () =>
			trackAnalytics(ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED),
		trackCardView: () =>
			trackAnalytics(ANALYTICS_EVENTS.COLLECTION_CARD_VIEWED),
		trackExperienceListExpanded: () =>
			trackAnalytics(ANALYTICS_EVENTS.EXPERIENCE_LIST_EXPANDED),
		trackExperienceCardsScrolled: () =>
			trackAnalytics(
				ANALYTICS_EVENTS.COLLECTION_EXPERIENCE_LIST_SCROLLED,
			),
	};
};
