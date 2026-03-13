import { useEffect, useState } from 'react';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES, PLATFORM_NAME } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

interface TPopupTrackingProps {
	collectionId: number | string;
	collectionName: string;
	isMobile?: boolean;
}

export const usePopupTracking = ({
	collectionId,
	collectionName,
	isMobile = false,
}: TPopupTrackingProps) => {
	const [showDescription, setShowDescription] = useState(false);
	const [hasTracked, setHasTracked] = useState(false);

	useEffect(() => {
		if (showDescription) {
			setHasTracked(true);
			trackEvent({
				eventName: 'Collection Page Popup Shown',
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Description',
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
				[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
				[ANALYTICS_PROPERTIES.PLATFORM_NAME]: isMobile
					? PLATFORM_NAME.MOBILE
					: PLATFORM_NAME.DESKTOP,
			});
		} else if (hasTracked) {
			trackEvent({
				eventName: 'Collection Page Popup Closed',
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Description',
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
				[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
				[ANALYTICS_PROPERTIES.PLATFORM_NAME]: isMobile
					? PLATFORM_NAME.MOBILE
					: PLATFORM_NAME.DESKTOP,
			});
		}
	}, [showDescription, collectionName, collectionId, isMobile, hasTracked]);

	return {
		showDescription,
		setShowDescription,
	};
};
