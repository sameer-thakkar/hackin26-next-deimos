import { useEffect, useState } from 'react';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES, PLATFORM_NAME } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

type PopupType = 'Overview' | 'Reviews';

interface PopupTrackingProps {
	collectionId: number | string;
	collectionName: string;
	isMobile?: boolean;
}

export const usePopupTracking = ({
	collectionId,
	collectionName,
	isMobile = false,
}: PopupTrackingProps) => {
	const [showOverview, setShowOverview] = useState(false);
	const [showReviews, setShowReviews] = useState(false);
	const [previousPopupType, setPreviousPopupType] = useState<PopupType | ''>(
		'',
	);

	useEffect(() => {
		const isOpen = showOverview || showReviews;
		const popupType = isOpen
			? showOverview
				? 'Overview'
				: 'Reviews'
			: previousPopupType;

		if (isOpen) setPreviousPopupType(popupType);
		if (popupType !== '') {
			trackEvent({
				eventName: isOpen
					? 'Collection Page Popup Shown'
					: 'Collection Page Popup Closed',
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: popupType,
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
				[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collectionName,
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
				[ANALYTICS_PROPERTIES.PLATFORM_NAME]: isMobile
					? PLATFORM_NAME.MOBILE
					: PLATFORM_NAME.DESKTOP,
			});
		}
	}, [showOverview, showReviews, collectionName, collectionId, isMobile]);

	return {
		showOverview,
		showReviews,
		setShowOverview,
		setShowReviews,
	};
};
