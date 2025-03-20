import { useEffect, useRef } from 'react';

import usePageLoaded from 'Hooks/usePageLoaded';
import { trackEvent } from 'Utils/analytics';

const taskMap = {
	longtask: 1000,
	'long-animation-frame': 100,
};

type TEntryTypes = keyof typeof taskMap;
const MAX_TRACKING_EVENT_COUNT = 20;

export const usePerformanceMonitoring = ({
	task,
	startObserving = true,
	triggeredBy,
}: {
	task: TEntryTypes;
	startObserving?: boolean;
	triggeredBy?: string;
}) => {
	const isPageLoaded = usePageLoaded();
	const eventTrackedCountRef = useRef(0);

	useEffect(() => {
		if (
			typeof window === 'undefined' ||
			!window.PerformanceObserver ||
			!isPageLoaded ||
			!startObserving
		) {
			return;
		}

		const processEntries = (list: PerformanceObserverEntryList) => {
			const entries = list.getEntries();
			const totalDuration = entries.reduce(
				(sum, entry) => sum + entry.duration,
				0,
			);

			if (
				totalDuration >= taskMap[task] &&
				eventTrackedCountRef.current < MAX_TRACKING_EVENT_COUNT
			) {
				eventTrackedCountRef.current += 1;
				trackEvent({
					eventName: 'Performance Lag Detected',
					Task: task,
					Entries: JSON.stringify(entries),
					HREF: window.location.href,
					'Triggered By': triggeredBy,
				});
			}
		};

		const observer = new PerformanceObserver(processEntries);
		observer.observe({ entryTypes: Array.isArray(task) ? task : [task] });

		return () => observer?.disconnect();
	}, [isPageLoaded, startObserving]);
};
