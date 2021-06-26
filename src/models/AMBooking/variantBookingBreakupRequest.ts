import { List, Record } from 'immutable';
import VariantBookingBreakupDetails from 'Models/AMBooking/variantBookingBreakupDetails';

class VariantBookingBreakupRequest extends Record(
	{
		clientCurrency: null,
		couponCode: '',
		variantBookingBreakupRequestList: null,
	},
	'VariantBookingBreakupRequest',
) {
	public clientCurrency: string;
	public couponCode: string;
	public variantBookingBreakupRequestList: List<VariantBookingBreakupDetails>;
}

export default VariantBookingBreakupRequest;
