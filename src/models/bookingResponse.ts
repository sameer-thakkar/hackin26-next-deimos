import { List, Record } from 'immutable';
import FreeTourInfo from './freeTourInfo';
import MicroauthDetails from './microauth/microauthDetails';
import SeatmapInfo from './seatmapInfo';
import SecurePaymentVerification from './securePaymentVerification';

class BookingResponse extends Record(
	{
		bookedStatus: null,
		duration: 0,
		freeTourInfo: new FreeTourInfo(),
		id: 0,
		inventoryDiscount: 0,
		inventoryLocalDate: '',
		inventoryLocalTime: '',
		microauthDetails: new MicroauthDetails(),
		paymentTransactionId: null,
		priceCouponDiscount: 0,
		pricePayable: 0,
		pricePayableClientCurrencyAmount: 0,
		pricePayableClientCurrencyCode: '',
		pricePayableClientCurrencySymbol: '',
		pricePayableCurrencyCode: '',
		pricePayableUsd: 0,
		seatmapInfo: List<SeatmapInfo>([]),
		secureId: '',
		securePaymentVerificationInfo: new SecurePaymentVerification(),
		status: '',
		totalCashback: 0,
		totalExtraCharges: 0,
		transactionAmount: 0,
		uiOrderId: null,
	},
	'BookingResponse',
) {
	public id: number;
	public bookedStatus: string;
	public duration: number;
	public inventoryDiscount: number;
	public inventoryLocalDate: string;
	public inventoryLocalTime: string;
	public freeTourInfo: FreeTourInfo;
	public microauthDetails?: MicroauthDetails;
	public paymentTransactionId: number;
	public priceCouponDiscount?: number;
	public pricePayable: number;
	public pricePayableClientCurrencyAmount?: number;
	public pricePayableClientCurrencyCode?: string;
	public pricePayableClientCurrencySymbol?: string;
	public pricePayableUsd: number;
	public pricePayableCurrencyCode: string;
	public secureId: string;
	public securePaymentVerificationInfo: SecurePaymentVerification;
	public status: string;
	public seatmapInfo?: List<SeatmapInfo>;
	public totalCashback?: number;
	public totalExtraCharges?: number;
	public transactionAmount?: number;
	public uiOrderId: string;
}

export default BookingResponse;
