import { Box, Button, Text } from '@headout/eevee';
import InstagramIcon from '@headout/onix/web/ui/socials/stroke/Instagram';

import { HERO_LION_KING_MOBILE_URL } from 'Containers/common/creatorsCampaign/constants';

import Image from 'Components/common/image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SOCIAL_LINKS } from 'Constants/constants';

import { styles } from './styles';

export const NoSlotsAvailableHero = () => {
	const intl = useIntlAdapter();

	return (
		<Box className={styles.heroSectionContent}>
			<Box className={styles.heroSectionBody}>
				<Box className={styles.noSlotsAvailableSection}>
					<Box className={styles.noSlotsAvailableContent}>
						<Box>
							<Text className={styles.noSlotsAvailableTitle}>
								{intl.t(
									'CREATORS_CAMPAIGN.HERO.NO_SLOTS_AVAILABLE_TITLE',
								)}
							</Text>
							<Text
								className={styles.noSlotsAvailableDescription}
							>
								{intl.t(
									'CREATORS_CAMPAIGN.HERO.NO_SLOTS_AVAILABLE_DESCRIPTION',
								)}
							</Text>
						</Box>
						<Button
							as='button'
							size='medium'
							variant='primary'
							btnType='white'
							primaryText={intl.t(
								'CREATORS_CAMPAIGN.HERO.FOLLOW_HEADOUT',
							)}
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
					<Image
						src={HERO_LION_KING_MOBILE_URL}
						alt=''
						width={280}
						height={240}
					/>
				</Box>
			</Box>
		</Box>
	);
};
