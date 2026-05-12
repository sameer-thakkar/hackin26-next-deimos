import { Box, Text } from '@headout/eevee';

import { HERO_MAGIC_MAN_MOBILE_URL } from 'Containers/common/creatorsCampaign/constants';

import Image from 'Components/common/image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { styles } from './styles';

export const SlotsAvailableHero = () => {
	const intl = useIntlAdapter();

	return (
		<Box className={styles.heroSectionContent}>
			<Box className={styles.heroSectionBody}>
				<Box className={styles.creditsOfferSection}>
					<Box className={styles.creditsOfferText}>
						<Text className={styles.creditsOfferDescription}>
							{intl.t(
								'CREATORS_CAMPAIGN.HERO.FREE_CREDITS_TITLE',
							)}
						</Text>
						<Box className={styles.creditsOfferBadge}>
							<Text>
								{intl.t(
									'CREATORS_CAMPAIGN.HERO.ONE_YEAR_VALIDITY',
								)}
							</Text>
						</Box>
					</Box>
				</Box>
				<Box className={styles.heroMobileImageContainer}>
					<Image
						src={HERO_MAGIC_MAN_MOBILE_URL}
						alt=''
						width={280}
						height={240}
					/>
				</Box>
			</Box>
		</Box>
	);
};
