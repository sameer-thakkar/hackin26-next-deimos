import fetchWrapper from 'Utils/fetchWrapper';
import { error } from 'Utils/logUtils';

import {
	receiveTgidBilinkConfig,
	requestTgidBilinkConfig,
} from 'Actions/biLink';

import { BI_LINK_URL } from 'Constants/constants';

export const fetchTgidBilinkConfig = () => (dispatch: any) => {
	const url = BI_LINK_URL;

	dispatch(requestTgidBilinkConfig());

	return fetchWrapper(url)
		.then(response => response.json())
		.then(configJson => {
			dispatch(receiveTgidBilinkConfig({ url, configJson }));
		})
		.catch(err => {
			error(err);
			// notify.showNetworkError(err);
		});
};
