/* eslint-disable import/prefer-default-export */
import 'isomorphic-fetch';
import PlatformUtils from 'Utils/platformUtils';

const API_CDN_BASE_URL = process.env.NEXT_PUBLIC_API_CDN_BASE_URL;

const handleErrors = response => {
	if (!response.ok) {
		const err = new Error(response.statusText);
		err.response = response;
		return Promise.reject(err);
	}
	return Promise.resolve(response);
};

const commonFetchProductList = (productIds, useSeatmapPrices = false) =>
	fetch(
		`${API_CDN_BASE_URL}/api/v5/tour-group/list?ids[]=${productIds.join(
			',',
		)}&use-seatmap-prices=${useSeatmapPrices}`,
	).then(handleErrors);

export const fetchProductList = PlatformUtils.isDesktop()
	? ids => commonFetchProductList(ids, true)
	: ids => commonFetchProductList(ids, false);
