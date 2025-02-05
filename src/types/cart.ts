import type {
	BillablePrice,
	BreakupMetaData,
	PriceBreakup,
} from 'src/types/breakup';

export interface CartResponse {
	id: number;
	userHsid: string | null;
	calipsoUserId: string | null;
	expiryTime: number;
	cartItems: CartItem[];
	unavailableCartItems: CartItem[];
	breakup: Breakup;
}

export interface CartItem {
	tourGroupId: number;
	variantId: number;
	tourIds: number[];
	tourInformation: Record<number, TourInformation>;
	isUnAvailable?: boolean;
}

export interface TourInformation {
	inventoryDate: string;
	inventoryTime: string;
	paxInformation: Record<string, number>;
	priceProfileType: string;
}

export interface Breakup {
	priceBreakup: PriceBreakup;
	billablePrice: BillablePrice;
	usingCoupon: boolean;
	appliedCoupon: string | null;
	couponError: string | null;
	breakupMetaData: BreakupMetaData;
}
