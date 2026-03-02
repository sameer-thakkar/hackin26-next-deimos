import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { styles } from './styles';
import type { TAboutCard } from './types';

export const AboutCard = ({
	Icon,
	title,
	description,
	className,
}: TAboutCard & { className?: string }) => (
	<Box className={cx(styles.card, className)}>
		<Icon />
		<Box className={styles.cardContent}>
			<Text className={styles.cardContentTitle}>{title}</Text>
			<Text className={styles.cardContentDescription}>{description}</Text>
		</Box>
	</Box>
);
