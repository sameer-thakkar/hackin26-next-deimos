import { notify } from 'Components/common/notify';

import fetch from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { receiveBanners, requestBanners } from 'Actions/banner';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import type { BannersData } from 'ReduxTypes/banner';

type Params = {
	cityCode: string;
	bannerPlatform: string;
};

export const fetchCityBanners =
	({ cityCode, bannerPlatform }: Params) =>
	(dispatch: any, getState: any) => {
		const cityParam = `city=${cityCode}`;
		const resourceParam = `resource-type=HO_CITY_BANNER`;
		const platformParam = `platform=${bannerPlatform}`;
		const params = `${cityParam}&${resourceParam}&${platformParam}`;
		const url = `${getApiCDNBaseUrlV2({
			state: getState(),
		})}/api/v2/banners/?${params}`;

		if (!shouldFetch(getState(), url, 120)) return Promise.resolve();
		dispatch(incrementAPICount());
		dispatch(requestBanners({ cityCode, params: platformParam }));

		return fetch(url)
			.then(response => response.json())
			.then(json => {
				const { banners: bannersList }: { banners: BannersData } = json;
				dispatch(decrementAPICount());
				dispatch(
					receiveBanners({
						cityCode,
						params: platformParam,
						bannersList,
					}),
				);
			})
			.catch(err => {
				error(err);
				dispatch(setAPIServerAPIStatus(url, err.status));
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
