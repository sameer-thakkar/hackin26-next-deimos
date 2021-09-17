import { List, Record } from 'immutable';
import PrimaryCollection from 'Models/primaryCollection';
import { Collection } from 'Models/collection';
import Country from 'Models/country';
import Currency from 'Models/currency';
import { Descriptor } from 'Models/descriptor';
import Image from 'Models/image';
import ListingPrice from 'Models/listingPrice';
import Location from 'Models/location';
import { Review, ReviewsDetails } from 'Models/review';
import { Category } from 'Models/category';

export class ProductCity extends Record({
	code: null,
	country: null,
	displayName: null,
}) {
	public code: string;
	public displayName: string;
	public country: Country;
}

class Product extends Record({
	additionalInfo: null,
	adhoc: '',
	allTags: List<string>(['']),
	averageRating: null,
	callToAction: null,
	cancellation: '',
	cancellationPolicy: null,
	canonicalUrl: null,
	city: null,
	collectionsFromRoot: List<string>([]),
	confirmedTicketInfo: null,
	currency: null,
	descriptors: List<Descriptor>([]),
	discountedFuturesExpiryDate: null,
	discountedFuturesListingPrice: null,
	displaySeatsLeftDisabled: null,
	displayTags: List<string>(['']),
	endLocation: null,
	exclusions: null,
	faq: '',
	flexiDate: false,
	hasFreeCancellation: null,
	hasHotelPickup: null,
	hasInstantConfirmation: null,
	hasMobileTicket: null,
	hasSkipTheLine: null,
	highlights: null,
	id: null,
	imageUploads: null,
	inclusions: null,
	language: null,
	listingPrice: null,
	listingPricesInAllCurrencies: null,
	maxDuration: null,
	media: null,
	metaDescription: null,
	metaTitle: null,
	minDuration: null,
	name: '',
	neighbourhood: '',
	noIndex: null,
	primaryCategory: null,
	primaryCollection: null,
	primarySubCategory: null,
	promotionLabel: null,
	reviewCount: null,
	reviewsDetails: null,
	shortSummary: null,
	startLocation: null,
	summary: null,
	supportedLanguages: List<string>([]),
	ticketDeliveryInfo: null,
	topReviews: null,
	tourType: null,
	url: null,
	urlSlugs: null,
	validity: null,
	variants: null,
	vendorSanitaryImages: null,
	vendorSanitaryInfo: null,
	venueId: null,
}) {
	public id: number;
	public venueId?: number;
	public name: string;
	public neighbourhood?: string;
	public url: string;
	public discountedFuturesExpiryDate: string;
	public city: ProductCity;
	public imageUploads: List<Image>;
	public displaySeatsLeftDisabled: boolean;
	public displayTags: List<string>;
	public allTags: List<string>;
	public promotionLabel?: string;
	public media: object;
	public metaTitle: string;
	public metaDescription: string;
	public summary: string;
	public shortSummary: string;
	public highlights: string;
	public faq?: string;
	public cancellation?: string;
	public adhoc?: string;
	public ticketDeliveryInfo?: string;
	public confirmedTicketInfo?: string;
	public inclusions?: string;
	public exclusions?: string;
	public additionalInfo?: string;
	public hasFreeCancellation?: boolean;
	public hasMobileTicket: boolean;
	public hasHotelPickup: boolean;
	public hasInstantConfirmation: boolean;
	public hasSkipTheLine: boolean;
	public flexiDate: boolean;
	public minDuration?: number;
	public maxDuration?: number;
	public startLocation?: Location;
	public cancellationPolicy: object;
	public endLocation?: Location;
	public tourType?: string;
	public descriptors: List<Descriptor>;
	public primaryCollection: PrimaryCollection;
	public collectionsFromRoot: List<Collection>;
	public primaryCategory: Category;
	public primarySubCategory: Category;
	public reviewsDetails: ReviewsDetails;
	public listingPrice?: ListingPrice;
	public currency: Currency;
	public listingPricesInAllCurrencies: List<ListingPrice>;
	public discountedFuturesListingPrice?: object;
	public callToAction?: string;
	public noIndex: boolean;
	public canonicalUrl?: string;
	public language: string;
	public supportedLanguages: List<string>;
	public averageRating?: number;
	public reviewCount?: number;
	public topReviews?: List<Review>;
	public variants?: object;
	public vendorSanitaryInfo?: string;
	public vendorSanitaryImages?: List<string>;
	public urlSlugs: Map<string, string>;
	public validity?: string;

	constructor(props) {
		super(props);
	}
}

export default Product;
