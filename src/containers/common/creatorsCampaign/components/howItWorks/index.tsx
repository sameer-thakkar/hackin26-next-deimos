import { Box, Text } from '@headout/eevee';

import { HOW_IT_WORKS_SECTION_ID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { getSteps } from './constants';
import { StepItem } from './StepItem';
import { styles } from './styles';

export const HowItWorks = () => (
	<Box id={HOW_IT_WORKS_SECTION_ID} className={styles.howItWorksContainer}>
		<Text className={styles.howItWorksTitle}>
			{strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.TITLE}
		</Text>
		<Box className={styles.howItWorksContent}>
			{getSteps().map(step => (
				<StepItem key={step.step} {...step} />
			))}
		</Box>
	</Box>
);
