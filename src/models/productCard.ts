import { List, Record } from 'immutable';
import ListingPrice from './listingPrice';
import Location from './location';
import { Descriptor } from './descriptor';

export class ProductPrimaryCollection extends Record({
	displayName: '',
	id: null,
	name: '',
	tags: List<string>(['']),
	url: '',
}) {
	public id: number;
	public name: string;
	public displayName: string;
	public tags: List<string>;
	public url: string;
}

export class ProductCard extends Record({
	allTags: null,
	averageRating: null,
	callToAction: '',
	cityCode: '',
	distance: null,
	cancellationPolicy: null,
	id: null,
	imageUrl: null,
	listingPrice: null,
	discountedFuturesListingPrice: null,
	name: '',
	neighbourhood: null,
	primaryCollection: new ProductPrimaryCollection(),
	promotionLabel: null,
	reviewCount: null,
	startPoint: null,
	tourGroupUrl: '',
	tourType: null,
	minDuration: null,
	urlSlugs: null,
	descriptors: List<Descriptor>([]),
}) {
	public id: number;
	public name: string;
	public tourType: string;
	public cityCode: string;
	public imageUrl: string;
	public tourGroupUrl: string;
	public listingPrice?: ListingPrice;
	public discountedFuturesListingPrice?: object;
	public cancellationPolicy: object;
	public neighbourhood: string;
	public primaryCollection: ProductPrimaryCollection;
	public allTags: List<string>;
	public reviewCount: number;
	public averageRating?: number;
	public callToAction: string;
	public promotionLabel?: string;
	public startPoint: Location;
	public distance?: number;
	public minDuration?: number;
	public urlSlugs: Map<string, string>;
	public descriptors: List<Descriptor>;

	constructor(props) {
		super(props);
	}
}

export default ProductCard;
