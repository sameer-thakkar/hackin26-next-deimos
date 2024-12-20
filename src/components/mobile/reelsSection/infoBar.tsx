import { useSelector } from 'react-redux';

import { Text } from '@headout/eevee';

import Image from 'Components/common/image';
import Drawer from 'Components/common/sideDrawer';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { Chevron } from 'Assets/commonSvgs';

import {
	getCollectionCardById,
	getCollectionCardIdsByCityCode,
	getCurrentCity,
} from 'Utils/stateUtils';

import type { TCollection } from 'ReduxTypes/collection';

import { VideoCollectionCardsCarousel } from '../mustDoThingsVideo/components/slideInOverlay';

import { reelInfoBarStyles } from './styles';

export const ReelInfoBottomBar = ({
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

	const styles = reelInfoBarStyles();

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
					<p className={styles.creatorName}>{name}</p>
					<p className={styles.creatorId}>{instaId}</p>
				</div>
			</div>
			<VideoCollectionCardsCarousel
				collectionsInfo={formattedCollections}
			/>
		</div>
	);
};
