import { shortenNumberToUnits } from '@headout/espeon/utils/number';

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
			lastMonthBookingCount,
		} = collection;

		const products = allCollectionProducts[String(collectionId)] ?? [];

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
			...(lastMonthBookingCount && {
				bookingInfo: {
					visibleBookingsCount: shortenNumberToUnits(
						lastMonthBookingCount,
					),
				},
			}),
			rankImageUrl: COLLECTION_CARD_RANK_FONTS[index] || undefined,
			firstUserImage,
			secondUserImage,
			products,
			title: strings.TOFU_VERTICAL_COLLECTION_LAYOUT
				.EXPERIENCES_CARD_TITLE,
			seeAllText: strings.CMN_SEE_ALL,
			shouldShowSeeAll: products.length >= 3,
			lang,
			labels: {
				bookings: strings.TOFU.BOOKINGS_LAST_MONTH,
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
