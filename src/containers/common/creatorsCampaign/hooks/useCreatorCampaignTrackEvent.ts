import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { CREATORS_CAMPAIGN_DEVICE_ID } from 'Constants/constants';

// Wraps trackEvent with common creators campaign properties
export const useCreatorCampaignTrackEvent = (campaignId?: string) => {
	return (eventData: Record<string, any>) => {
		trackEvent({
			[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.REFERRER_CREATOR]:
				campaignId ?? '',
			[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.SESSION_ID]:
				localStorage.getItem(CREATORS_CAMPAIGN_DEVICE_ID) ?? null,
			...eventData,
		});
	};
};
