import { ActionTypes } from 'Actions/actions';

export const requestBanners = ({
    cityCode,
    params
}: any) => ({
	cityCode,
	params,
	type: ActionTypes.REQUEST_BANNERS,
});
// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
export const receiveBanners = ({ cityCode, params, bannersList, url }) => ({
	cityCode,
	params,
	bannersList,
	type: ActionTypes.RECEIVE_BANNERS,
	url,
});
