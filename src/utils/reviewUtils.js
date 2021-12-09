import moment from 'moment';
import {
	getCityDisplayName,
	getURLSlugForEntity as getCanonicalURLfromProductUtils,
} from './productUtils';
import { DEFAULT_REVIEWER_DP } from 'Constants/constants';

export const getReviewsWithImageUrls = (tgId, reviews) => {
	if (!reviews) return null;

	return reviews
		.filter(review => !!review?.content.length)
		.map((review, index) => {
			// Sets a default DP for 50% of the reviewers
			if (Math.random() >= 0.5) {
				return {
					...review,
					reviewerImageUrl: DEFAULT_REVIEWER_DP,
				};
			}

			// we have images from 1-200 for https://cdn-s3-open.headout.com/reviews/<NUM>.jpg
			const n = ((tgId + index) % 200) + 1;

			return {
				...review,
				reviewerImageUrl: `https://cdn-s3-open.headout.com/reviews/${n}.jpg`,
			};
		});
};

export const getReviewsCount = reviews => {
	if (!reviews) return 0;

	return reviews.filter(review => !!review?.content.length).length;
};

export const getCanonicalURL = ({ product, paramLang }) => {
	if (!product) return null;
	return getCanonicalURLfromProductUtils({ product, paramLang });
};

export const isNoIndex = ({ product, reviews, paramLang }) => {
	if (!product) return true;
	if (!reviews) return true;
	if (paramLang && paramLang.toUpperCase() !== 'EN') return true;
	if (getReviewsCount(reviews) < 15) return true;
	return product?.noIndex;
};

export const getSiteMapMetaData = (product, reviews) => {
	const { name, imageUploads: image, averageRating, reviewCount } = product;
	const imageUrl = image.length
		? `https:${image?.[0]?.url}?auto=compress&w=768&h=480&fit=min`
		: '';

	return reviews.map(review => ({
		'@context': 'https://schema.org/',
		'@type': 'Review',
		itemReviewed: {
			'@type': 'Product',
			image: imageUrl,
			name,
			aggregateRating: {
				'@type': 'AggregateRating',
				ratingValue: averageRating,
				reviewCount,
			},
		},
		reviewRating: {
			'@type': 'Rating',
			ratingValue: review?.rating,
		},
		name: review?.title,
		author: {
			'@type': 'Person',
			name: review?.nonCustomerName,
		},
		datePublished: moment
			.unix(review?.reviewTime / 1000)
			.format('YYYY-MM-DD'),
		reviewBody: review?.content,
		publisher: {
			'@type': 'Organization',
			name: review?.source,
		},
	}));
};

export const getReviewsPageTitle = product => {
	if (!product) return null;
	return `Reviews - ${product?.name}, ${getCityDisplayName(
		product,
	)} - Headout`;
};

export const getReviewsMetaDescription = product => {
	if (!product) return null;
	return `Find out what genuine customers are saying about booking ${product?.name} from Headout. Real reviews from real people to get insights before booking online.`;
};

export const getReviewsFromStore = (store, tourGroupId, filterType) => {
	return store?.byTgIdAndFilter?.[
		evaluateReviewStoreKey(tourGroupId, filterType)
	];
};

export const setReviewsToStore = (store, tourGroupId, filterType, reviews) => {
	const reviewsMap = store?.byTgIdAndFilter;
	return {
		...store,
		byTgIdAndFilter: {
			...reviewsMap,
			[evaluateReviewStoreKey(tourGroupId, filterType)]: reviews,
		},
	};
};

export const evaluateReviewStoreKey = (tourGroupId, filterType) => {
	return `${tourGroupId}-${filterType}`;
};
