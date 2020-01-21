import { fromJS, List } from 'immutable';
import Banner from 'Models/banner';
import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { notify } from 'Utils/notify';
import { receiveBanners, requestBanners } from 'Actions/banner';

export const fetchBanners = ({ cityCode, params }) =>
	// Fetch banners depending on city
	(dispatch, getState) => {
		const url = `${UrlUtils.getApiCDNBaseUrl({
			state: getState(),
		})}/api/v1/banner/list?cityName=${cityCode}&${params}`;
		if (!StateUtils.shouldFetch(getState(), url, 120))
			return Promise.resolve();
		dispatch(incrementAPICount());
		dispatch(requestBanners({ cityCode, params }));
		return fetch(url)
			.then(response => response.json())
			.then(json => {
				dispatch(decrementAPICount());
				const banners = [];
				json.forEach(x => {
					banners.push(new Banner(fromJS(x)));
				});
				const bannersList = new List(banners);
				dispatch(
					receiveBanners({ cityCode, params, bannersList, url }),
				);
			})
			.catch(err => {
				LogUtils.error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};
