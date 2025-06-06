import { markCampaignAsClaimedOrExpired } from 'Components/mobile/campaign/utils';

import { ActionTypes } from 'Actions/actions';
import type { TDiscountInfo } from 'ReduxTypes/campaign';

export const setCampaignData = ({
	campaignExpiry,
	discountInfo,
	autoApplied,
	campaignId,
	isMysteryCampaign,
}: {
	campaignExpiry?: number; // Unix timestamp in milliseconds
	discountInfo?: TDiscountInfo;
	autoApplied?: boolean;
	campaignId?: string;
	isMysteryCampaign?: boolean;
}) => ({
	type: ActionTypes.SET_CAMPAIGN_DATA,
	payload: {
		campaignExpiry,
		discountInfo,
		autoApplied,
		campaignId,
		isMysteryCampaign,
	},
});

export const setCampaignClaimed = () => {
	markCampaignAsClaimedOrExpired();
	return {
		type: ActionTypes.SET_CAMPAIGN_CLAIMED,
	};
};

export const setShowCampaignAppliedModal = (show: boolean) => ({
	type: ActionTypes.SET_SHOW_CAMPAIGN_APPLIED_MODAL,
	payload: {
		showCampaignAppliedModal: show,
	},
});
