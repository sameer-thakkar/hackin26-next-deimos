import type { RefObject } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { trackEvent } from 'Utils/analytics';

export const useFloatingActionButton = (
	experiencesSectionRef: RefObject<HTMLElement>,
	eventPayload: Record<string, any>,
) => {
	const [showFloatingActionButton, setShowFloatingActionButton] =
		useState(false);
	const hasTrackedShow = useRef(false);
	const eventPayloadRef = useRef(eventPayload);
	eventPayloadRef.current = eventPayload;

	const trackViewAllExperiencesCTA = useCallback(() => {
		trackEvent({
			eventName: 'View All Experiences CTA Clicked',
			...eventPayloadRef.current,
		});
	}, []);

	useEffect(() => {
		const element = experiencesSectionRef.current;
		if (!element) return;

		const observer = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (
						!entry.isIntersecting &&
						entry.boundingClientRect.top < 0
					) {
						setShowFloatingActionButton(true);
						if (!hasTrackedShow.current) {
							hasTrackedShow.current = true;
							trackEvent({
								eventName: 'View All Experiences CTA Shown',
								...eventPayloadRef.current,
							});
						}
					} else {
						setShowFloatingActionButton(false);
					}
				});
			},
			{
				threshold: 0,
				rootMargin: '-20% 0px',
			},
		);

		observer.observe(element);

		return () => observer.disconnect();
	}, [experiencesSectionRef]);

	return {
		showFloatingActionButton,
		trackViewAllExperiencesCTA,
	};
};
