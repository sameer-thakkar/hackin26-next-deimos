import { ActionTypes } from 'Actions/actions';
import type { BannersData } from 'ReduxTypes/banner';

export const requestBanners = ({
	cityCode,
	params,
}: {
	cityCode: string;
	params: string;
}) => ({
	cityCode,
	params,
	type: ActionTypes.REQUEST_BANNERS,
});

export const receiveBanners = ({
	cityCode,
	params,
	bannersList,
}: {
	cityCode: string;
	params: string;
	bannersList: BannersData;
}) => ({
	cityCode,
	params,
	bannersList,
	type: ActionTypes.RECEIVE_BANNERS,
});
