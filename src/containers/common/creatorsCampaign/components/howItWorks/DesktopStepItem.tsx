import { Box, Text } from '@headout/eevee';

import { styles } from './styles';
import type { TStepItem } from './types';

export const DesktopStepItem = ({
	Icon,
	step,
	title,
	description,
}: TStepItem) => (
	<Box className={styles.desktopStepItem}>
		<Box className={styles.desktopStepIconWrapper}>
			<Icon width={26} height={26} />
		</Box>
		<Box className={styles.desktopStepItemText}>
			<Text className={styles.desktopStepLabel}>{step}</Text>
			<Text className={styles.desktopStepTitle}>{title}</Text>
			<Text className={styles.desktopStepDescription}>{description}</Text>
		</Box>
	</Box>
);
