import type { RefObject } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { trackEvent } from 'Utils/analytics';

export const useFloatingActionButton = (
	experiencesSectionRef: RefObject<HTMLElement>,
	eventPayload: Record<string, any>,
) => {
	const [showFloatingActionButton, setShowFloatingActionButton] =
		useState(false);

	const trackShowFloatingActionButton = () => {
		trackEvent({
			eventName: 'View All Experiences CTA Shown',
			...eventPayload,
		});
	};

	const trackViewAllExperiencesCTA = () => {
		trackEvent({
			eventName: 'View All Experiences CTA Clicked',
			...eventPayload,
		});
	};

	const handleIntersection = useCallback(
		(entries: IntersectionObserverEntry[]) => {
			entries.forEach(entry => {
				if (
					!entry.isIntersecting &&
					window.scrollY > entry.target.getBoundingClientRect().top
				) {
					setShowFloatingActionButton(true);
					trackShowFloatingActionButton();
				} else {
					setShowFloatingActionButton(false);
				}
			});
		},
		[setShowFloatingActionButton],
	);

	useEffect(() => {
		const observer = new IntersectionObserver(handleIntersection, {
			threshold: 0,
			rootMargin: '-20% 0px',
		});

		if (experiencesSectionRef.current) {
			observer.observe(experiencesSectionRef.current);
		}

		return () => observer.disconnect();
	}, [handleIntersection, experiencesSectionRef]);

	return {
		showFloatingActionButton,
		trackViewAllExperiencesCTA,
	};
};
