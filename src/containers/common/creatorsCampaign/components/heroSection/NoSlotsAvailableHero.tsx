import { Box, Button, Text } from '@headout/eevee';
import InstagramIcon from '@headout/onix/web/ui/socials/stroke/Instagram';

import { LionKingMobile } from 'Assets/svg/creatorsCampaign/mobile/LionKing';

import { SOCIAL_LINKS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { styles } from './styles';

export const NoSlotsAvailableHero = () => (
	<Box className={styles.heroSectionContent}>
		<Box className={styles.heroSectionBody}>
			<Box className={styles.noSlotsAvailableSection}>
				<Box className={styles.noSlotsAvailableContent}>
					<Box>
						<Text className={styles.noSlotsAvailableTitle}>
							{
								strings.CREATORS_CAMPAIGN.HERO
									.NO_SLOTS_AVAILABLE_TITLE
							}
						</Text>
						<Text className={styles.noSlotsAvailableDescription}>
							{
								strings.CREATORS_CAMPAIGN.HERO
									.NO_SLOTS_AVAILABLE_DESCRIPTION
							}
						</Text>
					</Box>
					<Button
						as='button'
						size='medium'
						variant='primary'
						btnType='white'
						primaryText={
							strings.CREATORS_CAMPAIGN.HERO.FOLLOW_HEADOUT
						}
						className={styles.noSlotsAvailableButton}
						icon={<InstagramIcon />}
						onClick={() =>
							window.open(
								SOCIAL_LINKS.INSTAGRAM_HEADOUT_URL,
								'_blank',
								'noopener,noreferrer',
							)
						}
					/>
				</Box>
			</Box>
			<Box className={styles.heroMobileImageContainer}>
				<LionKingMobile />
			</Box>
		</Box>
	</Box>
);
