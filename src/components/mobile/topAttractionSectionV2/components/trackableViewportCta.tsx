import { useEffect } from 'react';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

const TrackableViewportCta = ({
	children,
	ctaRef,
	trackEventsData = {},
}: {
	children: React.ReactNode;
	ctaRef: React.RefObject<HTMLElement>;
	trackEventsData: Record<string, string>;
}) => {
	const isOnScreen = useOnScreen({
		ref: ctaRef,
		options: {
			threshold: 1,
		},
	});
	const { eventName, cityCode, lang, collectionId } = trackEventsData;

	useEffect(() => {
		if (isOnScreen) {
			trackCtaViewed();
		}
	}, [isOnScreen]);

	const trackCtaViewed = () => {
		trackEvent({
			eventName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
			...(collectionId && {
				[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionId,
			}),
		});
	};

	return children;
};

export default TrackableViewportCta;
