import { notify } from 'Components/common/notify';

import fetchWrapper from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';
import { shouldFetch } from 'Utils/stateUtils';

import {
	receiveTgidBilinkConfig,
	requestTgidBilinkConfig,
} from 'Actions/biLink';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

import { BI_LINK_URL } from 'Constants/constants';

export const fetchTgidBilinkConfig = () => (dispatch: any, getState: any) => {
	const url = BI_LINK_URL;

	if (!shouldFetch(getState(), url, 120)) return Promise.resolve();

	dispatch(requestTgidBilinkConfig());

	return fetchWrapper(url)
		.then(response => response.json())
		.then(configJson => {
			dispatch(receiveTgidBilinkConfig({ url, configJson }));
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			// notify.showNetworkError(err);
		});
};
