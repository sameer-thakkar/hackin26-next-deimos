import { decrementAPICount, incrementAPICount } from 'Actions/apiCount';
import { DATA_SOURCE_TYPE, STORE_ENTITY_TYPE } from 'Constants/constants';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';
import LocalStorage from 'Utils/localStoreUtils';
import SvgUtils from 'Utils/svgUtils';
import { receiveSeatingSVG, requestSeatingSVG } from 'Actions/booking';

export const fetchSeatingSVG = ({ id, svgUrl }) => dispatch => {
	dispatch(requestSeatingSVG(id));

	let storeResponseAvailable = false;

	const svgData = LocalStorage.read(`${STORE_ENTITY_TYPE.SEAT_SVG}${id}`);
	if (svgData) {
		dispatch(
			receiveSeatingSVG({
				id,
				svg: svgData,
				dataSource: DATA_SOURCE_TYPE.STORE,
			}),
		);
		storeResponseAvailable = true;
	}

	if (!storeResponseAvailable) {
		dispatch(incrementAPICount());
	}

	// NOTE: need to send request in this mode to allow s3 cors request
	return fetch(
		svgUrl.replace(
			'//s3.amazonaws.com/tourlandish/',
			'//cdn-s3.headout.com/',
		),
		{ credentials: 'same-origin' },
	)
		.then(response => response.text())
		.then(text => {
			LocalStorage.write(`${STORE_ENTITY_TYPE.SEAT_SVG}${id}`, text);
			if (!storeResponseAvailable) {
				dispatch(decrementAPICount());
			}
			dispatch(
				receiveSeatingSVG({ id, svg: SvgUtils.cleanSeatMapSvg(text) }),
			);
		})
		.catch(err => {
			LogUtils.error(err);
			if (!storeResponseAvailable) {
				dispatch(decrementAPICount());
			}
			notify.showNetworkError(err);
		});
};
