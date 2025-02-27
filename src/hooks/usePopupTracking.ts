import { useEffect, useState } from 'react';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES, PLATFORM_NAME } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

enum EPopupType {
	Overview = 'Overview',
	Reviews = 'Reviews',
	Description = 'Description',
}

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
	const [showOverview, setShowOverview] = useState(false);
	const [showReviews, setShowReviews] = useState(false);
	const [showDescription, setShowDescription] = useState(false);
	const [previousPopupType, setPreviousPopupType] = useState<EPopupType | ''>(
		'',
	);

	useEffect(() => {
		const isOpen = showOverview || showReviews || showDescription;
		const popupType = isOpen
			? showOverview
				? EPopupType.Overview
				: showReviews
				? EPopupType.Reviews
				: EPopupType.Description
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
	}, [
		showOverview,
		showReviews,
		showDescription,
		collectionName,
		collectionId,
		isMobile,
		previousPopupType,
	]);

	return {
		showOverview,
		showReviews,
		showDescription,
		setShowOverview,
		setShowReviews,
		setShowDescription,
	};
};
