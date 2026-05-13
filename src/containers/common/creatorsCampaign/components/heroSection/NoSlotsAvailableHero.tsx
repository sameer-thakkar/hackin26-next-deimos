import { Box, Button, Text } from '@headout/eevee';
import InstagramIcon from '@headout/onix/web/ui/socials/stroke/Instagram';

import {
	HERO_LION_KING_DESKTOP_URL,
	HERO_LION_KING_MOBILE_URL,
} from 'Containers/common/creatorsCampaign/constants';
import { useCreatorCampaignTrackEvent } from 'Containers/common/creatorsCampaign/hooks/useCreatorCampaignTrackEvent';
import { buildCreatorsCampaignUrl } from 'Containers/common/creatorsCampaign/utils';

import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SOCIAL_LINKS } from 'Constants/constants';

import { styles } from './styles';

const HERO_IMAGE_ALT = 'Headout creator campaign';

type TNoSlotsAvailableHeroProps = {
	campaignId?: string;
};

export const NoSlotsAvailableHero = ({
	campaignId,
}: TNoSlotsAvailableHeroProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const trackCampaignEvent = useCreatorCampaignTrackEvent(campaignId);

	const handleBrowseExperiences = () => {
		trackCampaignEvent({
			eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: intl.t(
				'CREATORS_CAMPAIGN.HERO.BROWSE_EXPERIENCES',
			),
		});
		window.open(
			buildCreatorsCampaignUrl(campaignId, true),
			'_blank',
			'noopener,noreferrer',
		);
	};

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
							primaryText={
								isDesktop
									? intl.t(
											'CREATORS_CAMPAIGN.HERO.BROWSE_EXPERIENCES',
									  )
									: intl.t(
											'CREATORS_CAMPAIGN.HERO.FOLLOW_HEADOUT',
									  )
							}
							className={styles.noSlotsAvailableButton}
							icon={isDesktop ? undefined : <InstagramIcon />}
							onClick={
								isDesktop
									? handleBrowseExperiences
									: () =>
											window.open(
												SOCIAL_LINKS.INSTAGRAM_HEADOUT_URL,
												'_blank',
												'noopener,noreferrer',
											)
							}
						/>
					</Box>
				</Box>
				<RenderOneOf positionalConditions={[isDesktop]}>
					<Box className={styles.desktopCharacterImageWrapper}>
						<Image
							src={HERO_LION_KING_DESKTOP_URL}
							width={851}
							height={628}
							alt={HERO_IMAGE_ALT}
							priority
							className={styles.desktopCharacterImage}
						/>
					</Box>
					<Box className={styles.heroMobileImageContainer}>
						<Image
							src={HERO_LION_KING_MOBILE_URL}
							width={317}
							height={243}
							alt={HERO_IMAGE_ALT}
							cropFaces={false}
							priority
						/>
					</Box>
				</RenderOneOf>
			</Box>
		</Box>
	);
};
