import { decrementAPICount } from 'Actions/apiCount';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import fetch from 'Utils/fetchWrapper';
import { notify } from 'Components/common/notify';
import { setVoucherData } from 'Actions/voucher';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import { changeLanguage } from 'Actions/language';

export const fetchVoucherData =
	(secureBookingId: string, lang: string) => dispatch => {
		const url = `${getApiBaseUrl()}/api/v2/vouchers/booking/${secureBookingId}?language=${lang}`;

		return fetch(url)
			.then(response => response.json())
			.then(voucherData => {
				dispatch(setVoucherData({ voucherData }));
				dispatch(
					changeLanguage({
						code: voucherData.language?.toLowerCase() ?? 'en',
					}),
				);
			})
			.catch(err => {
				dispatch(setAPIServerAPIStatus(url, err.status));
				error(err);
				notify.showNetworkError(err);
				dispatch(decrementAPICount());
			});
	};

export const fetchDummyVoucherData = (tid, vid, queryParams) => dispatch => {
	const url = `${getApiBaseUrl()}/api/v2/vouchers/dummy/?tid=${tid}&vid=${vid}&${queryParams}`;
	return fetch(url)
		.then(response => response.json())
		.then(voucherData => {
			dispatch(setVoucherData({ voucherData }));
			dispatch(
				changeLanguage({
					code: voucherData.language?.toLowerCase() ?? 'en',
				}),
			);
		})
		.catch(err => {
			dispatch(setAPIServerAPIStatus(url, err.status));
			error(err);
			notify.showNetworkError(err);
			dispatch(decrementAPICount());
		});
};
