import { useSelector } from 'react-redux';
import Link from 'next/link';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { RightArrowChevron } from 'Assets/svg/selectScreen';
import { StarFullSvg } from 'Assets/svg/star';

import { formatPrice, truncateNumber } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { videoCollectionCardsCarouselStyles } from './styles';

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

const VideoCollectionCardsCarousel = ({
	collectionsInfo,
}: {
	collectionsInfo: TCollectionCardData[];
}) => {
	const styles = videoCollectionCardsCarouselStyles();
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
						className={styles.container}
						href={url}
						key={displayName}
					>
						<Image
							src={image}
							alt={displayName}
							className={styles.image}
							height={78}
							width={58}
						/>
						<div className={styles.textContent}>
							<Conditional if={ratings.show}>
								<div className={styles.rating}>
									<StarFullSvg height={10} width={10} />
									<>
										{ratings.average}{' '}
										{`(${truncateNumber(ratings.count)})`}
									</>
								</div>
							</Conditional>
							<h4 className={styles.title}>{displayName}</h4>
							<h5 className={styles.price}>
								{getPriceLabel(price, currency)}
							</h5>
						</div>
						<div className={styles.arrow}>
							<RightArrowChevron />
						</div>
					</Link>
				),
			)}
		</div>
	);
};

export default VideoCollectionCardsCarousel;
