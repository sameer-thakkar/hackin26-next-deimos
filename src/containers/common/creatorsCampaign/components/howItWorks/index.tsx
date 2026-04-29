import { Box, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';

import PlatformUtils from 'Utils/platformUtils';

import { HOW_IT_WORKS_SECTION_ID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { getSteps } from './constants';
import { DesktopStepItem } from './DesktopStepItem';
import { StepItem } from './StepItem';
import { styles } from './styles';

export const HowItWorks = () => {
	const isDesktop = PlatformUtils.isDesktop();

	return (
		<>
			<Conditional if={isDesktop}>
				<Box
					id={HOW_IT_WORKS_SECTION_ID}
					className={styles.desktopContainer}
				>
					<Box className={styles.desktopInner}>
						<Text className={styles.desktopSectionTitle}>
							{strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.TITLE}
						</Text>
						<Box className={styles.desktopStepsRow}>
							{getSteps().map(item => (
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
						{strings.CREATORS_CAMPAIGN.HOW_IT_WORKS.TITLE}
					</Text>
					<Box className={styles.howItWorksContent}>
						{getSteps().map(step => (
							<StepItem key={step.step} {...step} />
						))}
					</Box>
				</Box>
			</Conditional>
		</>
	);
};
