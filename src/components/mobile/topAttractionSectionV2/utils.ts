import { getLanguage } from '@headout/espeon/constants/localisation';
import { formatBookingCount } from '@headout/espeon/utils/booking';

import { getRandomImage } from 'Utils/reviewUtils';

import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';

import type { TCollectionCardMapperProps } from './types';

export const mapCollectionsToCardProps = ({
	filteredCollections,
	allCollectionProducts,
	lang,
	currenciesMap,
	collectionCardLabels,
}: TCollectionCardMapperProps) => {
	if (!filteredCollections) return [];

	return filteredCollections.map((collection: any, index: number) => {
		const {
			medias,
			displayName,
			content,
			urlSlug,
			id: collectionId,
			cityCode: collectionCityCode,
			ratings,
			listingPrice,
			guestCount,
		} = collection;

		const products = allCollectionProducts[String(collectionId)] ?? [];
		const { aggregate } = guestCount || {};

		const { firstUserImage, secondUserImage } =
			getCollectionImages(displayName);

		const image = medias.find((media: any) => media.type === 'IMAGE');

		const collectionInfo = {
			id: collectionId,
			displayName,
			subtext: content?.subtext,
			cardImageUrl: image?.url,
			cardImageAltText: image?.metadata?.altText,
			cityCode: collectionCityCode,
			...(ratings && {
				ratingsInfo: {
					ratingsCount: ratings.count > 10 ? ratings.count : 0,
					averageRating: ratings.value,
				},
			}),
			startingPrice: listingPrice,
			urlSlug,
		};

		return {
			collectionInfo: collectionInfo,
			bookingInfo: {
				...(aggregate && {
					lifetimeGuestCount: formatBookingCount(
						aggregate,
						getLanguage(lang),
					),
				}),
			},
			rankImageUrl: COLLECTION_CARD_RANK_FONTS[index] || undefined,
			firstUserImage,
			secondUserImage,
			products,
			title: collectionCardLabels.experiencesCardTitle,
			seeAllText: collectionCardLabels.seeAll,
			shouldShowSeeAll: products.length >= 3,
			lang: getLanguage(lang),
			labels: {
				bookings: collectionCardLabels.bookings,
				from: collectionCardLabels.from,
				new: collectionCardLabels.new,
				offPercentage: collectionCardLabels.offPercentage,
				cashbackText: collectionCardLabels.cashbackText,
			},
			currencyList: Object.values(currenciesMap),
		};
	});
};

const getCollectionImages = (displayName: string) => ({
	firstUserImage: getRandomImage(displayName),
	secondUserImage: getRandomImage(displayName + '2'),
});
