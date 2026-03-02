import { Box, Text } from '@headout/eevee';

import { MagicManMobile } from 'Assets/svg/creatorsCampaign/mobile/MagicMan';

import { strings } from 'Constants/strings';

import { styles } from './styles';

export const SlotsAvailableHero = () => (
	<Box className={styles.heroSectionContent}>
		<Box className={styles.heroSectionBody}>
			<Box className={styles.creditsOfferSection}>
				<Box className={styles.creditsOfferText}>
					<Text className={styles.creditsOfferDescription}>
						{strings.CREATORS_CAMPAIGN.HERO.FREE_CREDITS_TITLE}
					</Text>
					<Box className={styles.creditsOfferBadge}>
						<Text>
							{strings.CREATORS_CAMPAIGN.HERO.ONE_YEAR_VALIDITY}
						</Text>
					</Box>
				</Box>
			</Box>
			<Box className={styles.heroMobileImageContainer}>
				<MagicManMobile />
			</Box>
		</Box>
	</Box>
);
