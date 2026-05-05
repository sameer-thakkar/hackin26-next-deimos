import { getLanguage } from '@headout/espeon/constants/localisation';
import { formatBookingCount } from '@headout/espeon/utils/booking';

import { getRandomImage } from 'Utils/reviewUtils';

import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { TCollectionCardMapperProps } from './types';

export const mapCollectionsToCardProps = ({
	filteredCollections,
	allCollectionProducts,
	lang,
	currenciesMap,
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
			title: strings.TOFU_VERTICAL_COLLECTION_LAYOUT
				.EXPERIENCES_CARD_TITLE,
			seeAllText: strings.CMN_SEE_ALL,
			shouldShowSeeAll: products.length >= 3,
			lang: getLanguage(lang),
			labels: {
				bookings: strings.TOFU.BOOKED_THIS,
				from: strings.FROM,
				new: strings.CMN_NEW,
				offPercentage: strings.OFF_PERCENT,
				cashbackText: strings.PRODUCT_CARD.CASHBACK,
			},
			currencyList: Object.values(currenciesMap),
		};
	});
};

const getCollectionImages = (displayName: string) => ({
	firstUserImage: getRandomImage(displayName),
	secondUserImage: getRandomImage(displayName + '2'),
});
