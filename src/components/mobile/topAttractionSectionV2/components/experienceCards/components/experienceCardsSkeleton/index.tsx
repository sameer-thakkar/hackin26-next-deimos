import { MiniVerticalProductCardSkeleton } from 'Components/mobile/miniProductCard/verticalCard/skeleton';
import { experienceCardsSkeletonStyles } from 'Components/mobile/topAttractionSectionV2/components/experienceCards/components/experienceCardsSkeleton/styles';

const ExperienceCardsSkeleton = ({ cardCount = 4 }: { cardCount?: number }) => {
	const styles = experienceCardsSkeletonStyles();

	return (
		<div
			className={styles.wrapper}
			data-qa-marker='qaid-skeleton-experience-cards-wrapper'
		>
			<div
				className={styles.arrow}
				aria-hidden='true'
				data-qa-marker='qaid-skeleton-experience-cards-arrow'
			/>
			<div
				className={styles.title}
				aria-hidden='true'
				data-qa-marker='qaid-skeleton-experience-cards-title'
			/>

			<div
				className={styles.container}
				data-qa-marker='qaid-skeleton-experience-cards-container'
			>
				{Array.from({ length: cardCount }).map((_, index) => (
					<MiniVerticalProductCardSkeleton
						className='product-card-wrap'
						key={index}
					/>
				))}

				<div
					className={styles.viewAllCta}
					data-qa-marker='qaid-skeleton-experience-cards-view-all'
				>
					<div
						className={styles.viewAllText}
						data-qa-marker='qaid-experience-cards-view-all-text'
					/>
				</div>
			</div>
		</div>
	);
};

export default ExperienceCardsSkeleton;
