import { HEADOUT_DOMAIN } from 'Constants/constants';

export const buildCreatorsCampaignUrl = (
	campaignId?: string,
	openLogin?: boolean,
): string => {
	const url = new URL(`https://${HEADOUT_DOMAIN}`);
	url.searchParams.set('utm_source', 'instagram');
	url.searchParams.set('utm_medium', 'creators');
	url.searchParams.set('utm_campaign', 'wallet-experiment');
	if (campaignId) url.searchParams.set('utm_content', campaignId);
	if (openLogin) url.searchParams.set('openLogin', 'true');
	return url.toString();
};
