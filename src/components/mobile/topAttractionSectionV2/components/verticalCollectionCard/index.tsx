import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { StarRating } from '@headout/espeon/components/StarRating';

import { storeUserShownIntent } from 'Components/common/appDrops/utils';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import ExperienceCards from 'Components/mobile/topAttractionSectionV2/components/experienceCards';
import { useCollectionAnalytics } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/hooks/useCollectionAnalytics';
import { useCollectionData } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/hooks/useCollectionData';
import { verticalCardStyles } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/styles';
import type { TVerticalCollectionCardProps } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/types';
import {
	getCollectionImages,
	getFormattedPrice,
} from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/utils';

import { DownNoTailArrowSvg } from 'Assets/svg/tourListPage';

import useOnScreen from 'Hooks/useOnScreen';

import { COLLECTION_CARD_RANK_FONTS } from 'Constants/constants';
import { strings } from 'Constants/strings';

const VerticalCollectionCard = ({
	collectionInfo,
	index,
	lang,
	parentIdentifier,
	sectionDataPayload = {},
	handleCardClick,
	isExperienceCardsVisible = false,
}: TVerticalCollectionCardProps) => {
	const cardRef = useRef<HTMLDivElement | null>(null);
	const router = useRouter();
	const isOnScreen = useOnScreen({ ref: cardRef, options: { threshold: 1 } });

	const {
		cardImageUrl,
		displayName,
		subtext,
		urlSlugs,
		id: collectionId,
		cityCode,
		ratingsInfo: ratings,
		startingPrice,
	} = collectionInfo;

	const {
		products,
		lastMonthBookingCount,
		currenciesMap,
		collectionUrlAsPath,
	} = useCollectionData(collectionId, cityCode, urlSlugs, lang);

	const {
		trackCardClick,
		trackCardView,
		trackSeeAllExperiences,
		trackExperienceCardsScrolled,
		trackExperienceListExpanded,
	} = useCollectionAnalytics({
		collectionId,
		displayName,
		cityCode,
		index,
		parentIdentifier,
		sectionDataPayload,
	});

	const { productCards = [], total: totalProducts } = products || {};
	const { firstUserImage, secondUserImage } =
		getCollectionImages(displayName);

	const priceLabel = startingPrice
		? `${strings.FROM} ${getFormattedPrice(startingPrice, currenciesMap)}`
		: '';

	useEffect(() => {
		if (isOnScreen) {
			trackCardView();
		}
	}, [isOnScreen]);

	const handleSeeAllExperiencesClick = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		trackSeeAllExperiences();
		router.push(collectionUrlAsPath);
	};

	const handleCollectionCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		trackCardClick();
		handleCardClick?.(e);
	};

	const styles = verticalCardStyles();

	const bookingsLabel = strings.TOFU.BOOKINGS_LAST_MONTH;

	return (
		<div
			id={`vertical-collection-card-${index}`}
			onClick={handleCollectionCardClick}
			data-qa-marker='qaid-vertical-collection-card-wrapper'
		>
			<div
				ref={cardRef}
				className={styles.card}
				data-qa-marker='qaid-vertical-collection-card-container'
			>
				<div
					className={styles.imageContainer}
					data-qa-marker='qaid-vertical-collection-card-image-container'
				>
					<Conditional if={index + 1}>
						<Text
							as='span'
							className={styles.rankContainer}
							data-qa-marker='qaid-vertical-collection-card-rank'
						>
							<Image
								className={styles.imageStyles}
								src={COLLECTION_CARD_RANK_FONTS[index]}
								width={26}
								height={30}
								density={2.1}
								alt={'rank-' + (index + 1)}
							/>
						</Text>
					</Conditional>
					<Image
						className={styles.imageStyles}
						src={cardImageUrl}
						width={126}
						height={168}
						density={2.1}
						alt={displayName}
					/>
				</div>

				<div
					className={styles.details}
					data-qa-marker='qaid-vertical-collection-card-details'
				>
					<div className={styles.detailsTop}>
						<div className={styles.descriptor}>
							<Conditional if={ratings?.ratingsCount}>
								<div data-qa-marker='qaid-vertical-collection-card-rating'>
									<StarRating
										rating={ratings?.averageRating}
										ratingCount={ratings?.ratingsCount}
										size='small'
										multipleStars={false}
										lang={lang}
										ratingLabelText={strings.CMN_NEW}
									/>
								</div>
							</Conditional>
							<Text
								as='h3'
								className={`${styles.header} ${styles.collectionName}`}
								data-qa-marker='qaid-vertical-collection-card-title'
							>
								{displayName}
							</Text>
						</div>

						<div
							className={styles.bookings}
							data-qa-marker='qaid-vertical-collection-card-bookings'
						>
							<div className={styles.bookingsImageContainer}>
								<div className={styles.bookingsProfileImg}>
									<Image
										src={firstUserImage}
										width={13}
										height={13}
										density={2.1}
										alt={displayName}
									/>
								</div>
								<div
									className={`${styles.bookingsProfileImg} ${styles.bookingsSecondRandomImage}`}
								>
									<Image
										src={secondUserImage}
										width={13}
										height={13}
										density={2.1}
										alt={displayName}
									/>
								</div>
							</div>
							<Text
								as='label'
								className={styles.bookingsLabel}
								data-qa-marker='qaid-vertical-collection-card-bookings-count'
							>
								{lastMonthBookingCount?.visibleBookingsCount ??
									'10K'}
								+ {bookingsLabel}
							</Text>
						</div>

						<Text
							as='span'
							className={styles.collectionSubtext}
							data-qa-marker='qaid-vertical-collection-card-subtext'
						>
							{subtext}
						</Text>
					</div>

					<Conditional if={priceLabel}>
						<Text
							as='span'
							className={styles.priceLink}
							data-qa-marker='qaid-vertical-collection-card-price'
						>
							<Text as='span'>{priceLabel}</Text>
							<div
								className={
									isExperienceCardsVisible
										? styles.upArrow
										: 'down-arrow'
								}
								data-qa-marker='qaid-vertical-collection-card-arrow'
							>
								<DownNoTailArrowSvg
									className={styles.priceLinkSvg}
								/>
							</div>
						</Text>
					</Conditional>
				</div>
			</div>

			<ExperienceCards
				isExperienceCardsVisible={isExperienceCardsVisible}
				productCards={productCards}
				totalExperiences={totalProducts}
				handleSeeAllCtaClick={handleSeeAllExperiencesClick}
				cityCode={cityCode}
				lang={lang}
				collectionId={collectionId}
				trackExperienceCardsScrolled={trackExperienceCardsScrolled}
				trackExperienceListExpanded={trackExperienceListExpanded}
				trackUserIntent={storeUserShownIntent}
			/>
		</div>
	);
};

export default React.memo(VerticalCollectionCard);
