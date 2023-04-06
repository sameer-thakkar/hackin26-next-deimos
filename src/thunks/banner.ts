import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { receiveBanners, requestBanners } from 'Actions/banner';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchBanners =
	({ cityCode, params }: any) =>
	// Fetch banners depending on city
	(dispatch: any, getState: any) => {
		const url = `${getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/banner/list?cityName=${cityCode}&${params}`;
		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
		dispatch(incrementAPICount());
		dispatch(requestBanners({ cityCode, params }));
		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				// @ts-expect-error TS(7034): Variable 'banners' implicitly has type 'any[]' in ... Remove this comment to see the full error message
				const banners = [];
				json.forEach((x: any) => {
					banners.push(x);
				});
				// @ts-expect-error TS(7005): Variable 'banners' implicitly has an 'any[]' type.
				const bannersList = banners;
				dispatch(
					receiveBanners({ cityCode, params, bannersList, url }),
				);
			})
			.catch(err => {
				error(err);
				dispatch(setAPIServerAPIStatus(url, err.status));
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
