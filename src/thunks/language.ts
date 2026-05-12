import { fetchLanguageList } from 'Services/language/fetchLanguageList';

import { notify } from 'Components/common/notify';

import { error } from 'Utils/logUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import { receiveLanguages, requestLanguages } from 'Actions/language';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchLanguages = () => (dispatch: any, _getState: any) => {
	const url = `${getApiCDNBaseUrlV2()}/api/v1/language/list`;

	dispatch(requestLanguages());

	return fetchLanguageList()
		.then(json => {
			dispatch(receiveLanguages({ list: json, url }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
		});
};
