import { MiniVerticalProductCardSkeleton } from 'Components/mobile/miniProductCard/verticalCard/skeleton';
import { experienceCardsSkeletonStyles } from 'Components/mobile/topAttractionSectionV2/components/experienceCards/components/experienceCardsSkeleton/styles';

const ExperienceCardsSkeleton = ({ cardCount = 4 }: { cardCount?: number }) => {
	const styles = experienceCardsSkeletonStyles();

	return (
		<div className={styles.wrapper}>
			<div className={styles.arrow} aria-hidden='true' />
			<div className={styles.title} aria-hidden='true' />

			<div className={styles.container}>
				{Array.from({ length: cardCount }).map((_, index) => (
					<MiniVerticalProductCardSkeleton
						className='product-card-wrap'
						key={index}
					/>
				))}

				<div className={styles.viewAllCta}>
					<div className={styles.viewAllText} />
				</div>
			</div>
		</div>
	);
};

export default ExperienceCardsSkeleton;
