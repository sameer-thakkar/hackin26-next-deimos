import { MediaType } from 'Zustand/entityTypes/generics';
import type { TProduct } from 'Zustand/entityTypes/product';

/**
 * Converts Product Card data object to the schema
 * compatible with FE to avoid cascading changes.
 * @param input Product Card Object in New Schema
 * @param currentLang Current Language to put the slug in the right place
 * @returns Product Card Object in Old Schema
 */
const mapNewToOldProductCard = (input: any, currentLang = 'EN') => {
	const showRatings = !!(input.ratings?.count > 10);

	return {
		...input,
		id: input.id,
		name: input.displayName,
		media: {
			productImages: input.medias?.map(
				(media: {
					url: any;
					type: any;
					metadata: {
						altText: any;
						videoDuration: any;
						uploadDate: any;
					};
				}) => ({
					url: media.url,
					type: media.type,
					metadata: {
						altText: media.metadata?.altText,
						height: null, // Add appropriate height if available
						width: null, // Add appropriate width if available
						videoDuration: media.metadata?.videoDuration,
						uploadDate: media.metadata?.uploadDate,
						filename: '', // Add appropriate filename if available
						fileSize: null, // Add appropriate file size if available
					},
					info: {
						sourceType: 'SOURCED', // Set sourceType as needed
						sourceUrl: '', // Add source URL if applicable
						credit: '', // Add credit if available
						filename: '', // Add filename if available
						fileSize: null, // Add file size if applicable
					},
				}),
			),
		},
		microBrandInfo: {
			descriptors: input.descriptors || null,
			highlights: null,
			supportedLanguages: [input.language],
			metaTitle: null,
			metaDescription: '',
		},
		ratingsInfo: {
			ratingsCount: input.ratings.count,
			averageRating: input.ratings.value,
			showRatings,
		},
		reviewsDetails: {
			ratingsCount: input.ratings.count,
			averageRating: input.ratings.value,
			showRatings,
		},
		ratingsCount: input.ratings.count,
		averageRating: input.ratings.value,
		showRatings,
		cityDisplayName: input.primaryCity?.displayName,
		cityCode: input.primaryCity?.code,
		ratingCount: input.ratings.count,
		startPoint: {
			latitude: null, // Add latitude if available
			longitude: null, // Add longitude if available
		},
		urlSlugs: {
			[currentLang]: input.urlSlug,
		},
		currencyCode: input.listingPrice?.currencyCode,
		highlights: input.content.highlights,
		tourGroupUrl: input.urlSlug,
	};
};

export const mapOldToNewProductCardList = (
	input: any,
	currentLang = 'EN',
): TProduct => {
	return {
		...input,
		id: input.id,
		displayName: input.name,
		medias: input.media?.productImages?.map(
			(media: {
				url?: string | null;
				type?: string | null;
				metadata?: {
					altText?: string | null;
					videoDuration?: number | null;
					uploadDate?: string | null;
				};
			}) => ({
				url: media.url,
				type: media.type ?? MediaType.IMAGE,
				metadata: {
					altText: media.metadata?.altText,
					videoDuration: media.metadata?.videoDuration,
					uploadDate: media.metadata?.uploadDate,
				},
			}),
		),
		descriptors: input.microBrandInfo?.descriptors,
		language: input.microBrandInfo?.supportedLanguages?.[0] || 'EN',
		ratings: {
			count:
				input.showRatings == null ||
				input.showRatings === undefined ||
				input.showRatings
					? input.ratingsCount ||
					  input.ratingsInfo?.ratingsCount ||
					  input.ratingCount ||
					  0
					: 0,
			value: input.averageRating || input.ratingsInfo?.averageRating || 0,
		},
		primaryCity: {
			displayName: input.cityDisplayName,
			code: input.cityCode,
		},
		urlSlug: input.urlSlugs?.[currentLang] || input.tourGroupUrl || '',
		content: {
			highlights: input.highlights,
		},
	};
};

export default mapNewToOldProductCard;
