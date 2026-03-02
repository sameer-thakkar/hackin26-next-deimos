import { Box, Text } from '@headout/eevee';

import { styles } from './styles';
import type { TStepItem } from './types';

export const StepItem = ({ Icon, step, title, description }: TStepItem) => (
	<Box className={styles.howItWorksContentItemContainer}>
		<Box className={styles.howItWorksContentItemIconContainer}>
			<Icon width={20} height={20} />
		</Box>
		<Box className={styles.howItWorksContentItemContent}>
			<Text className={styles.howItWorksContentItemContentTitle}>
				{step}
			</Text>
			<Text className={styles.howItWorksContentItemContentSubtitle}>
				{title}
			</Text>
			<Text className={styles.howItWorksContentItemContentDescription}>
				{description}
			</Text>
		</Box>
	</Box>
);
