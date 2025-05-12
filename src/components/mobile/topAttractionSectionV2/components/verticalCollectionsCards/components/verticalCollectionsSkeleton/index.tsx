import ExperienceCardsSkeleton from 'Components/mobile/topAttractionSectionV2/components/experienceCards/components/experienceCardsSkeleton';
import { skeletonStyles } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/components/verticalCollectionsSkeleton/styles';

const VerticalCollectionCardSkeleton = ({ rank }: { rank: number }) => {
	const styles = skeletonStyles();

	return (
		<div>
			<div
				className={styles.card}
				data-qa-marker='qaid-vertical-collection-card-skeleton'
			>
				<div
					className={styles.imageContainer}
					data-qa-marker='qaid-vertical-collection-card-image'
				/>

				<div
					className={styles.details}
					data-qa-marker='qaid-vertical-collection-card-details'
				>
					<div className={styles.detailsTop}>
						<div
							className={styles.rating}
							data-qa-marker='qaid-vertical-collection-card-rating'
						/>
						<div
							className={styles.header}
							data-qa-marker='qaid-vertical-collection-card-header'
						/>

						<div
							className={styles.bookings}
							data-qa-marker='qaid-vertical-collection-card-bookings'
						/>

						<div
							className={styles.collectionSubtext}
							data-qa-marker='qaid-vertical-collection-card-subtext'
						/>
					</div>

					<div
						className={styles.priceLink}
						data-qa-marker='qaid-vertical-collection-card-price'
					/>
				</div>
			</div>

			{rank === 0 && <ExperienceCardsSkeleton cardCount={4} />}
		</div>
	);
};

export default VerticalCollectionCardSkeleton;
