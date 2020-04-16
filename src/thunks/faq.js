import { receiveFaqs, requestFaqs } from 'Actions/faq';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchFaqs = () => dispatch => {
	dispatch(requestFaqs());
	const url = `${getApiBaseUrl()}/api/v1/faqs`;
	return fetch(url)
		.then(response => response.json())
		.then(json => {
			dispatch(
				receiveFaqs({
					generalFaqs: json[0].data,
					categoryFaqs: json[1].data,
				}),
			);
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
