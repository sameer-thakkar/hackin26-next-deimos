import { useMemo } from 'react';

import { Box, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { HOW_IT_WORKS_SECTION_ID } from 'Constants/constants';

import { getSteps } from './constants';
import { DesktopStepItem } from './DesktopStepItem';
import { StepItem } from './StepItem';
import { styles } from './styles';
import type { THowItWorksProps } from './types';

export const HowItWorks = ({ step1, step2, step3 }: THowItWorksProps = {}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const steps = useMemo(
		() => getSteps(intl, { step1, step2, step3 }),
		[intl, step1, step2, step3],
	);

	return (
		<>
			<Conditional if={isDesktop}>
				<Box
					id={HOW_IT_WORKS_SECTION_ID}
					className={styles.desktopContainer}
				>
					<Box className={styles.desktopInner}>
						<Text className={styles.desktopSectionTitle}>
							{intl.t('CREATORS_CAMPAIGN.HOW_IT_WORKS.TITLE')}
						</Text>
						<Box className={styles.desktopStepsRow}>
							{steps.map(item => (
								<DesktopStepItem key={item.step} {...item} />
							))}
						</Box>
					</Box>
				</Box>
			</Conditional>

			<Conditional if={!isDesktop}>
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
			</Conditional>
		</>
	);
};
