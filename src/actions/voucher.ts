import { ActionTypes } from 'Actions/actions';

export const setVoucherData = ({ voucherData }) => ({
	payload: { voucherData },
	type: ActionTypes.SET_VOUCHER_DATA,
});
