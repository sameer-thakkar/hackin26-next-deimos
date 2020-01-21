import { Map, Record } from 'immutable';

export class Review extends Record({
	content: null,
	customerUserId: null,
	id: null,
	nonCustomerCountryCode: null,
	nonCustomerName: null,
	rating: null,
	reviewTime: null,
	reviewerImageUrl: null,
	source: null,
	title: null,
	tourId: null,
}) {
	public id: number;
	public tourId: number;
	public customerUserId: number;
	public nonCustomerName: string;
	public nonCustomerCountryCode?: string;
	public reviewerImageUrl?: string;
	public rating: number;
	public title: string;
	public content: string;
	public source: string;
	public reviewTime: number;

	constructor(props) {
		super(props);
	}
}

export class ReviewsDetails extends Record({
	averageRating: null,
	ratingsCount: null,
	ratingsSplit: null,
	reviewsCount: null,
}) {
	public reviewsCount: number;
	public ratingsCount: number;
	public averageRating: number;
	public ratingsSplit: Map<string, number>;

	constructor(props) {
		super(props);
	}
}

export default Review;
