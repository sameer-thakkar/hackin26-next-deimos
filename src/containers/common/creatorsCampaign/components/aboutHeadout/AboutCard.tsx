import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import Image from 'Components/common/image';

import { styles } from './styles';
import type { TAboutCardProps } from './types';

export const AboutCard = ({
	iconUrl,
	title,
	description,
	className,
}: TAboutCardProps) => (
	<Box className={cx(styles.card, className)}>
		<Image
			src={iconUrl}
			width={283}
			height={250}
			alt=''
			layout='fixed'
			className={styles.cardImage}
		/>
		<Box className={styles.cardContent}>
			<Text className={styles.cardContentTitle}>{title}</Text>
			<Text className={styles.cardContentDescription}>{description}</Text>
		</Box>
	</Box>
);
