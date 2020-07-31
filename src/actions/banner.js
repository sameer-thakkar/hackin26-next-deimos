import { ActionTypes } from 'Actions/actions';

export const requestBanners = ({ cityCode, params }) => ({
	cityCode,
	params,
	type: ActionTypes.REQUEST_BANNERS,
});
export const receiveBanners = ({ cityCode, params, bannersList, url }) => ({
	cityCode,
	params,
	bannersList,
	type: ActionTypes.RECEIVE_BANNERS,
	url,
});
