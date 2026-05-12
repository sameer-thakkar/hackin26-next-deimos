import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { HOW_IT_WORKS_SECTION_ID } from 'Constants/constants';

import { getSteps } from './constants';
import { StepItem } from './StepItem';
import { styles } from './styles';

export const HowItWorks = () => {
	const intl = useIntlAdapter();
	const steps = useMemo(() => getSteps(intl), [intl]);

	return (
		<Box
			id={HOW_IT_WORKS_SECTION_ID}
			className={styles.howItWorksContainer}
		>
			<Text className={styles.howItWorksTitle}>
				{intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.TITLE')}
			</Text>
			<Box className={styles.howItWorksContent}>
				{steps.map(step => (
					<StepItem key={step.step} {...step} />
				))}
			</Box>
		</Box>
	);
};
