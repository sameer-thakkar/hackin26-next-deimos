import { receiveFaqs, requestFaqs } from 'Actions/faq';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notify } from 'Utils/notify';

export const fetchFaqs = () => dispatch => {
	dispatch(requestFaqs());

	return fetch(`${UrlUtils.getApiBaseUrl()}/api/v1/faqs`)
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
			LogUtils.error(err);
			notify.showNetworkError(err);
		});
};
