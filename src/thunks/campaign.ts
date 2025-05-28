import type { RootStateOrAny } from 'react-redux';
import type { Dispatch } from 'redux';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getCampaignDetails } from 'Utils/stateUtils';

import { triggerItineraryRequest } from 'Thunks/itinerary';
import { setCampaignClaimed } from 'Actions/campaign';

import { LOG_LEVELS } from 'Constants/constants';

export const markCampaignClaimed =
	(piid: string) =>
	async (dispatch: Dispatch<any>, getState: () => RootStateOrAny) => {
		try {
			const state = getState();
			const { discountInfo } = getCampaignDetails(state);
			if (!discountInfo) return;
			const { coupon } = await triggerItineraryRequest(piid);
			if (!coupon) return;
			if (coupon?.code === discountInfo?.discountCode) {
				dispatch(setCampaignClaimed());
			}
		} catch (e) {
			sendCoralogixLog({
				title: '[Campaign]: Failed to mark campaign claimed',
				severity: LOG_LEVELS.INFO as any,
				metaData: {
					error: e,
					piid,
				},
			});
		}
	};
