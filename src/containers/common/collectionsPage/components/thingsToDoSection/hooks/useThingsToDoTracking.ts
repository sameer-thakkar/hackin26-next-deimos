import { useMemo } from 'react';

import type { TTrackingContext } from '@headout/espeon/components/SliceThingsToDoSection';

import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

/**
 * Custom hook for Things To Do section tracking context
 */
export const useThingsToDoTracking = (): TTrackingContext => {
	return useMemo(
		() => ({
			onStarredCategoryClick: ({
				name,
				rank,
			}: {
				name: string;
				rank?: number;
			}) => {
				scheduleIdleTask(() =>
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
						[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
						...(typeof rank === 'number' && {
							[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.RANK]: rank,
						}),
					}),
				);
			},
			onCategoryTabClick: ({
				categoryName,
			}: {
				categoryName: string;
			}) => {
				scheduleIdleTask(() =>
					trackEvent({
						eventName: ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_TAB,
						[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]:
							categoryName,
					}),
				);
			},
			onSubCategoryClick: ({ name }: { name: string }) => {
				scheduleIdleTask(() =>
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
						[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
					}),
				);
			},
			onViewAllClick: ({ name }: { name: string }) => {
				scheduleIdleTask(() =>
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.BROWSE_BY_THEMES.THEME_SELECTED,
						[ANALYTICS_PROPERTIES.BROWSE_BY_THEMES.LABEL]: name,
					}),
				);
			},
		}),
		[],
	);
};
