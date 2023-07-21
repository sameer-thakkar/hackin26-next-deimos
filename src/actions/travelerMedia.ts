import { ActionTypes } from 'Actions/actions';

export const requestTravelerMedia = ({
	tgId,
	filterType,
}: {
	tgId: number | string;
	filterType: string;
}) => ({
	payload: {
		tgId,
		filterType,
	},
	type: ActionTypes.REQUEST_TRAVELER_MEDIA,
});

export const receiveTravelerMediaByTgid = ({
	tgId,
	filterType,
	travelerMedia,
	url,
}: {
	tgId: number | string;
	filterType: string;
	url: string;
	travelerMedia: any;
}) => ({
	payload: {
		tgId,
		filterType,
		url,
		travelerMedia,
	},
	type: ActionTypes.RECEIVE_TRAVELER_MEDIA_BY_TGID,
});

export const appendTravelerMediaByTgid = ({
	tgId,
	filterType,
	travelerMedia,
	url,
}: {
	tgId: number | string;
	filterType: string;
	url: string;
	travelerMedia: any;
}) => ({
	payload: {
		tgId,
		filterType,
		url,
		travelerMedia,
	},
	type: ActionTypes.APPEND_TRAVELER_MEDIA_BY_TGID,
});
