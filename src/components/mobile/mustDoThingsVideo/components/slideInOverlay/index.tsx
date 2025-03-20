import React from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';

import { VideoPlayerWithControls } from '@headout/espeon/components/common/VideoPlayerWithControls';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { RightArrow } from 'Assets/svg/header/RightArrow';
import { RightArrowChevron } from 'Assets/svg/selectScreen';
import { StarFullSvg } from 'Assets/svg/star';

import { formatPrice, truncateNumber } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { collectionItem, fullPageSlideIn } from './styles';

export type TCollectionCardData = {
	displayName: string;
	price: number;
	currency: string;
	url: string;
	ratings: {
		show: boolean;
		count: number;
		average: number;
	};
	image: string;
};
type Props = {
	videoUrl: string;
	fallbackImageURl: string;
	title: string;
	onBackAction: () => void;

	collectionsInfo: TCollectionCardData[];
};

const SlideInOverlay = ({
	collectionsInfo,
	videoUrl,
	fallbackImageURl,
	title,
	onBackAction,
}: Props) => {
	const styles = fullPageSlideIn();

	const showCollections = !!collectionsInfo.length;

	return (
		<div className={styles.container}>
			<div className={styles.navbar}>
				<button className={styles.backButton} onClick={onBackAction}>
					<RightArrow />
				</button>
				<h3>{title}</h3>
			</div>

			<VideoPlayerWithControls
				source={{
					src: videoUrl,
					provider: 'html5',
				}}
				thumbnailUrl={fallbackImageURl}
				containerClass={styles.video}
				controlType='complex'
				autoplay
			/>

			<Conditional if={showCollections}>
				<VideoCollectionCardsCarousel
					collectionsInfo={collectionsInfo}
				/>
			</Conditional>
		</div>
	);
};

export const VideoCollectionCardsCarousel = ({
	collectionsInfo,
}: {
	collectionsInfo: TCollectionCardData[];
}) => {
	const styles = fullPageSlideIn();
	const collectionItemStyles = collectionItem();
	const currenciesMap = useSelector((state: any) => getCurrenciesMap(state));
	const getPriceLabel = (price: number, currency: string) => {
		const currencyObj = currenciesMap?.[currency];
		const collectionStartingPrice = formatPrice(price, currencyObj);
		const priceLabel = `${strings.FROM} ${collectionStartingPrice}`;
		return priceLabel;
	};

	return (
		<div className={styles.collectionCarousel}>
			{collectionsInfo.map(
				({ image, ratings, displayName, price, currency, url }) => (
					<Link
						className={collectionItemStyles.container}
						href={url}
						key={displayName}
					>
						<Image
							src={image}
							alt={displayName}
							className={collectionItemStyles.image}
							height={78}
							width={58}
						/>
						<div className={collectionItemStyles.textContent}>
							<Conditional if={ratings.show}>
								<div className={collectionItemStyles.rating}>
									<StarFullSvg height={10} width={10} />
									<>
										{ratings.average}{' '}
										{`(${truncateNumber(ratings.count)})`}
									</>
								</div>
							</Conditional>
							<h4 className={collectionItemStyles.title}>
								{displayName}
							</h4>
							<h5 className={collectionItemStyles.price}>
								{getPriceLabel(price, currency)}
							</h5>
						</div>
						<div className={collectionItemStyles.arrow}>
							<RightArrowChevron />
						</div>
					</Link>
				),
			)}
		</div>
	);
};

export default SlideInOverlay;
