import { Record } from 'immutable';

class ListingPrice extends Record(
	{
		cashbackType: null,
		cashbackValue: null,
		bestDiscount: 0,
		finalPrice: 0,
		currencyCode: null,
		minimumPayablePrice: null,
		originalPrice: 0,
		otherPricesExist: true,
		type: null,
	},
	'ListingPrice',
) {
	public originalPrice: number;
	public finalPrice: number;
	public currencyCode: number;
	public minimumPayablePrice?: number;
	public cashbackValue: number;
	public cashbackType: string;
	public bestDiscount: number;
	public type: string;
	public otherPricesExist: boolean;
}

class PrimaryCollection extends Record(
	{
		id: null,
		name: '',
		displayName: '',
		url: '',
	},
	'PrimaryCollection',
) {
	public id: number;
	public name: string;
	public displayName: string;
	public url: string;
}

class ProductSearchResult extends Record(
	{
		averageRating: null,
		callToAction: null,
		cityCode: '',
		id: null,
		imageUrl: '',
		isHidden: null,
		listingPrice: null,
		name: '',
		neighbourhood: '',
		primaryCollection: null,
		reviewCount: null,
	},
	'ProductSearchResult',
) {
	public id: number;
	public reviewCount?: number;
	public averageRating?: number;
	public name: string;
	public cityCode: string;
	public imageUrl: string;
	public neighbourhood?: string;
	public primaryCollectionDisplayName?: string;
	public listingPrice?: ListingPrice;
	public primaryCollection?: PrimaryCollection;
	public callToAction?: string;
	public isHidden: boolean;
	public currencyCode?: string;
}

export default ProductSearchResult;
