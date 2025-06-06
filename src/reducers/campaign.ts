import { ActionTypes } from 'Actions/actions';
import type { TCampaignState } from 'ReduxTypes/campaign';

const initialState: TCampaignState = {
	showCampaignAppliedModal: false,
	autoApplied: false,
	isMysteryCampaign: false,
};

export const campaignStore = (
	state = initialState,
	action: {
		type: string;
		payload?: TCampaignState;
	},
) => {
	switch (action.type) {
		case ActionTypes.SET_CAMPAIGN_DATA:
			return {
				...state,
				campaignId: action.payload?.campaignId,
				campaignExpiry: action.payload?.campaignExpiry,
				discountInfo: action.payload?.discountInfo,
				autoApplied: action.payload?.autoApplied ?? false,
				isMysteryCampaign: action.payload?.isMysteryCampaign ?? false,
			};
		case ActionTypes.SET_CAMPAIGN_CLAIMED:
			return {
				...state,
				showCampaign: false,
				campaignExpiry: undefined,
				autoApplied: false,
				discountInfo: undefined,
				campaignId: undefined,
				isMysteryCampaign: false,
			};
		case ActionTypes.SET_SHOW_CAMPAIGN_APPLIED_MODAL:
			return {
				...state,
				showCampaignAppliedModal:
					action.payload?.showCampaignAppliedModal ?? false,
			};
		default:
			return state;
	}
};
