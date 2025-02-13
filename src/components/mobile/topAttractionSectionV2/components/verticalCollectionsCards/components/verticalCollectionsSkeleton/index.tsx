import ExperienceCardsSkeleton from 'Components/mobile/topAttractionSectionV2/components/experienceCards/components/experienceCardsSkeleton';
import { skeletonStyles } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/components/verticalCollectionsSkeleton/styles';

const VerticalCollectionCardSkeleton = ({ rank }: { rank: number }) => {
	const styles = skeletonStyles();

	return (
		<div>
			<div
				className={styles.card}
				data-qa-marker='collection-card-skeleton'
			>
				<div className={styles.imageContainer} />

				<div className={styles.details}>
					<div className={styles.detailsTop}>
						<div className={styles.rating} />
						<div className={styles.header} />

						<div className={styles.bookings} />

						<div className={styles.collectionSubtext} />
					</div>

					<div className={styles.priceLink} />
				</div>
			</div>

			{rank === 0 && <ExperienceCardsSkeleton cardCount={4} />}
		</div>
	);
};

export default VerticalCollectionCardSkeleton;
