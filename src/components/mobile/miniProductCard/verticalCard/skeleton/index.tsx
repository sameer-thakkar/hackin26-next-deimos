import { skeletonStyles } from './styles';

export const MiniVerticalProductCardSkeleton = ({
	className = '',
}: {
	className?: string;
}) => {
	const styles = skeletonStyles();
	return (
		<div
			className={styles.container + ' ' + className}
			data-qa-marker='dummy-product-card'
		>
			<div className={styles.image} />
			<div className={styles.contentContainer}>
				<div className={styles.contentBar} />
				<div className={styles.contentBar} />
				<div className={styles.contentBar} />
				<div className={styles.contentBar} />
				<div className={styles.contentBar} />
				<div className={styles.contentBar} />
			</div>
		</div>
	);
};
