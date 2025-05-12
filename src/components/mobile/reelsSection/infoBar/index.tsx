import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';

import Image from 'Components/common/image';
import VideoCollectionCardsCarousel from 'Components/mobile/reelsSection/videoCollectionCardsCarousel';

import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrentCity,
} from 'Utils/stateUtils';

import type { TCollection } from 'ReduxTypes/collection';

import { storyInfoBarStyles } from './styles';

const StoryInfoBar = ({
	profileImageUrl,
	name,
	instaId,
}: {
	profileImageUrl: string;
	name: string;
	instaId: string;
}) => {
	const cityCode = useSelector(state => getCurrentCity(state)?.cityCode);
	const collectionIds = useSelector(state =>
		getCollectionCardIdsByCityCode(state, cityCode),
	);
	const collectionsArray: TCollection[] = useSelector(state =>
		collectionIds.map((collectionId: any) =>
			getCollectionCardById(state, collectionId),
		),
	);

	const formattedCollections = collectionsArray.map(collection => ({
		displayName: collection.displayName,
		price: collection.startingPrice.listingPrice,
		currency: collection.startingPrice.currency,
		url: collection.urlSlug,
		ratings: {
			show: true,
			count: collection.ratingsInfo.ratingsCount,
			average: collection.ratingsInfo.averageRating,
		},
		image: collection.cardImageUrl,
	}));

	const styles = storyInfoBarStyles();

	return (
		<div className={styles.infoBarContainer}>
			<div className={styles.creatorInfoContainer}>
				<Image
					className={styles.creatorProfilePicture}
					src={profileImageUrl}
					alt='user profile picture'
					width={36}
					height={36}
				/>
				<div className={styles.nameIdContainer}>
					<Text className={styles.creatorName}>{name}</Text>
					<Text className={styles.creatorId}>{instaId}</Text>
				</div>
			</div>
			<VideoCollectionCardsCarousel
				collectionsInfo={formattedCollections}
			/>
		</div>
	);
};

export default StoryInfoBar;
