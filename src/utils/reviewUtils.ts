import dayjs from 'Utils/dayjsUtil';
import { sanitiseURLProtocol } from 'Utils/imageUtils';

import { DEFAULT_REVIEWER_DP } from 'Constants/constants';

import {
	getCityDisplayName,
	getURLSlugForEntity as getCanonicalURLfromProductUtils,
} from './productUtils';

export const getReviewsWithImageUrls = (tgId: any, reviews: any) => {
	if (!reviews) return null;

	return reviews
		.filter((review: any) => !!review?.content.length)
		.map((review: any, index: any) => {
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

export const getRandomImage = (index: number) => {
	const n = (index % 200) + 1;
	return `https://cdn-s3-open.headout.com/reviews/${n}.jpg`;
};

export const getReviewsCount = (reviews: any) => {
	if (!reviews) return 0;

	return reviews.filter((review: any) => !!review?.content.length).length;
};

export const getCanonicalURL = ({ product, paramLang }: any) => {
	if (!product) return null;
	return getCanonicalURLfromProductUtils({ product, paramLang });
};

export const getSiteMapMetaData = (product: any, reviews: any) => {
	const { name, imageUploads, averageRating, reviewCount } = product;
	const imageUrl = imageUploads.length
		? sanitiseURLProtocol(
				imageUploads?.[0]?.url,
				'auto=compress&w=768&h=480&fit=min',
		  )
		: '';

	return reviews.map((review: any) => ({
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
		datePublished: dayjs
			.unix(review?.reviewTime / 1000)
			.format('YYYY-MM-DD'),
		reviewBody: review?.content,
		publisher: {
			'@type': 'Organization',
			name: review?.source,
		},
	}));
};

export const getReviewsPageTitle = (product: any) => {
	if (!product) return null;
	return `Reviews - ${product?.name}, ${getCityDisplayName(
		product,
	)} - Headout`;
};

export const getReviewsMetaDescription = (product: any) => {
	if (!product) return null;
	return `Find out what genuine customers are saying about booking ${product?.name} from Headout. Real reviews from real people to get insights before booking online.`;
};

export const getReviewsFromStore = (
	store: any,
	tourGroupId: any,
	filterType: string = 'TOP',
) => {
	return store?.byTgIdAndFilter?.[
		evaluateReviewStoreKey(tourGroupId, filterType)
	];
};

export const evaluateReviewStoreKey = (tourGroupId: any, filterType: any) => {
	return `${tourGroupId}-${filterType}`;
};
