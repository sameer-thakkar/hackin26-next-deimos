import { Box, Button, Text } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import MailIcon from '@headout/onix/web/ui/stroke/Mail';
import { cx } from '@headout/pixie/css';

import {
	HERO_MAGIC_MAN_DESKTOP_URL,
	HERO_MAGIC_MAN_MOBILE_URL,
	HERO_STAR_DESKTOP_URL,
} from 'Containers/common/creatorsCampaign/constants';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';

import StarIcon from 'Assets/svg/starIcon';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { styles } from './styles';
import type { TSlotsAvailableHeroProps } from './types';

const HERO_IMAGE_ALT = 'Headout creator campaign';

export const SlotsAvailableHero = ({
	email,
	emailError,
	isLoading,
	signup,
	creditAmount,
	onEmailChange,
	onEmailBlur,
	onClaim,
}: TSlotsAvailableHeroProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const signupText =
		signup ?? intl.t('CREATORS_CAMPAIGN.HERO.HEADOUT_EXCLUSIVE');
	const formattedCreditAmount = creditAmount
		? `₹${creditAmount}`
		: intl.t('CREATORS_CAMPAIGN.HERO.CREDITS_AMOUNT');

	if (isDesktop) {
		return (
			<Box className={styles.heroSectionContent}>
				<Box
					className={cx(
						styles.heroSectionBody,
						styles.heroSectionBodySlotsDesktop,
					)}
				>
					<Text className={styles.desktopHeroTitle}>
						{intl.t(
							'CREATORS_CAMPAIGN.HERO.FREE_CREDITS_DESKTOP_PREFIX',
						)}
						<span className={styles.desktopHeroTitleHighlight}>
							{formattedCreditAmount}
						</span>
						{intl.t(
							'CREATORS_CAMPAIGN.HERO.FREE_CREDITS_DESKTOP_SUFFIX',
						)}
					</Text>
					<Box className={styles.desktopBadgesRow}>
						<Conditional if={!!signupText}>
							<Text className={styles.desktopBadgeText}>
								{signupText}
							</Text>
							<Box className={styles.desktopStarIcon}>
								<StarIcon />
							</Box>
						</Conditional>
						<Text className={styles.desktopBadgeText}>
							{intl.t('CREATORS_CAMPAIGN.HERO.ONE_YEAR_VALIDITY')}
						</Text>
					</Box>
					<Box className={styles.desktopFormRow}>
						<Box>
							<Box className={styles.desktopEmailInputContainer}>
								<input
									className={cx(
										styles.desktopEmailInput,
										emailError &&
											styles.desktopEmailInputHasError,
									)}
									type='email'
									placeholder={intl.t(
										'CREATORS_CAMPAIGN.HERO.EMAIL_PLACEHOLDER',
									)}
									value={email}
									onChange={e =>
										onEmailChange(e.target.value)
									}
									onBlur={onEmailBlur}
								/>
								<RenderOneOf
									positionalConditions={[!!emailError]}
								>
									<Box
										className={
											styles.desktopEmailInputIconError
										}
									>
										<InfoCircle />
									</Box>
									<Box
										className={styles.desktopEmailInputIcon}
									>
										<MailIcon />
									</Box>
								</RenderOneOf>
							</Box>
							{emailError && (
								<Text className={styles.desktopEmailError}>
									{emailError}
								</Text>
							)}
						</Box>
						<Box className={styles.desktopClaimButton}>
							<Button
								as='button'
								size='medium'
								variant='primary'
								btnType='white'
								primaryText={intl.t(
									'CREATORS_CAMPAIGN.HERO.CLAIM_NOW',
								)}
								onClick={onClaim}
								state={isLoading ? 'loading' : 'default'}
							/>
						</Box>
					</Box>
					<Box className={styles.desktopCharacterImageWrapper}>
						<Image
							src={HERO_MAGIC_MAN_DESKTOP_URL}
							width={845}
							height={513}
							alt={HERO_IMAGE_ALT}
							priority
							className={styles.desktopCharacterImage}
						/>
						<Image
							src={HERO_STAR_DESKTOP_URL}
							width={256}
							height={205}
							alt=''
							priority
							className={styles.desktopStarOverlay}
						/>
					</Box>
				</Box>
			</Box>
		);
	}

	return (
		<Box className={styles.heroSectionContent}>
			<Box className={styles.heroSectionBody}>
				<Box className={styles.creditsOfferSection}>
					<Box className={styles.creditsOfferText}>
						<Text className={styles.creditsOfferDescription}>
							{intl.t(
								'CREATORS_CAMPAIGN.HERO.FREE_CREDITS_TITLE',
								{ amount: formattedCreditAmount },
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
						width={375}
						height={246}
						alt={HERO_IMAGE_ALT}
						priority
					/>
				</Box>
			</Box>
		</Box>
	);
};
