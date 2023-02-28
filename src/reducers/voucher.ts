import { ActionTypes } from 'Actions/actions';
import { getParsedHtml } from 'Utils/vouchers/voucherUtils';

export const voucherReducer = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.SET_VOUCHER_DATA: {
			const { voucherData } = action.payload;

			// parsing html for redemption instructions
			voucherData.extraInformationHtml = getParsedHtml(
				voucherData.extraInformationHtml,
			);

			return {
				...state,
				...voucherData,
			};
		}
		default:
			return state;
	}
};
