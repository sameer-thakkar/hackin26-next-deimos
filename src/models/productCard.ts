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
	inclusions: '',
	listingPrice: null,
	discountedFuturesListingPrice: null,
	name: '',
	neighbourhood: null,
	nextAvailableDate: '',
	primaryCollection: new ProductPrimaryCollection(),
	promotionLabel: null,
	reviewCount: null,
	startPoint: null,
	shortSummary: '',
	tourGroupUrl: '',
	tourType: null,
	minDuration: null,
	maxDuration: null,
	urlSlugs: null,
	descriptors: List<Descriptor>([]),
	validity: null,
}) {
	public id: number;
	public name: string;
	public tourType: string;
	public cityCode: string;
	public imageUrl: string;
	public tourGroupUrl: string;
	public listingPrice?: ListingPrice;
	public shortSummary: string;
	public discountedFuturesListingPrice?: object;
	public cancellationPolicy: object;
	public neighbourhood: string;
	public primaryCollection: ProductPrimaryCollection;
	public allTags: List<string>;
	public reviewCount: number;
	public averageRating?: number;
	public inclusions?: string;
	public callToAction: string;
	public promotionLabel?: string;
	public startPoint: Location;
	public distance?: number;
	public minDuration?: number;
	public maxDuration?: number;
	public urlSlugs: Map<string, string>;
	public descriptors: List<Descriptor>;
	public validity?: string;
	public nextAvailableDate?: string;

	constructor(props) {
		super(props);
	}
}

export default ProductCard;
