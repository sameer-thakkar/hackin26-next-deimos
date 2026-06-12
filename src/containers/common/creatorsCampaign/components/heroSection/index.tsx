'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import fetch from 'Utils/fetchWrapper';
import * as localStorageUtils from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CREATORS_CAMPAIGN_API_PATH,
	CREATORS_CAMPAIGN_CLAIMED_KEY_PREFIX,
	CREATORS_CAMPAIGN_DEVICE_ID,
	CREATORS_CAMPAIGN_GLOBALLY_CLAIMED_KEY,
	HOW_IT_WORKS_SECTION_ID,
} from 'Constants/constants';

import { useCreatorCampaignTrackEvent } from '../../hooks/useCreatorCampaignTrackEvent';
import type { TClaimStatus } from '../claimOverlay/types';
import { ClaimStatus } from '../claimOverlay/types';

import { EMAIL_REGEX } from './constants';
import { HeroBackground } from './HeroBackground';
import { NoSlotsAvailableHero } from './NoSlotsAvailableHero';
import { OffersMarquee } from './OffersMarquee';
import { SignUpForm } from './SignUpForm';
import { SlotsAvailableHero } from './SlotsAvailableHero';
import { styles } from './styles';
import type { THeroSectionProps } from './types';

const ClaimSwipesheet = dynamic(() =>
	import(/* webpackChunkName: "ClaimOverlay" */ '../claimOverlay').then(
		mod => mod.ClaimOverlay,
	),
);

export const HeroSection = ({
	campaignId,
	showHowItWorks = true,
	isSlotAvailable,
	deepLink,
	signup,
	creditAmount,
	skipMinCartCheck,
	marqueeLabel,
	onClaimSuccess,
}: THeroSectionProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const [isAtTop, setIsAtTop] = useState(true);
	const [email, setEmail] = useState('');
	const [emailError, setEmailError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [claimStatus, setClaimStatus] = useState<TClaimStatus>(null);
	const [isSwipesheetOpen, setIsSwipesheetOpen] = useState(false);
	const trackCampaignEvent = useCreatorCampaignTrackEvent(campaignId);
	//

	useEffect(() => {
		if (!localStorageUtils.read(CREATORS_CAMPAIGN_DEVICE_ID)) {
			const deviceId = crypto?.randomUUID?.() ?? String(Date.now());
			localStorageUtils.write(CREATORS_CAMPAIGN_DEVICE_ID, deviceId);
		}

		trackCampaignEvent({
			eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.EXPERIMENT_VIEWED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]: intl.t(
				'CREATORS_CAMPAIGN.ANALYTICS.EXPERIMENT_NAME',
			),
			[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.CAMPAIGN_STATUS]:
				isSlotAvailable ? 'Active' : 'Filled',
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only experiment_viewed (legacy effect used `[]`)
	}, []);

	useEffect(() => {
		const handleScroll = () => {
			setIsAtTop(prev => {
				const atTop = window.scrollY <= 0;
				return prev === atTop ? prev : atTop;
			});
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		handleScroll();

		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const handleClaim = async () => {
		trackCampaignEvent({
			eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: intl.t(
				'CREATORS_CAMPAIGN.ANALYTICS.CTA_TYPE_CLAIM',
			),
		});

		if (!campaignId) return;

		if (
			localStorageUtils.read(CREATORS_CAMPAIGN_GLOBALLY_CLAIMED_KEY) ||
			localStorageUtils.read(
				`${CREATORS_CAMPAIGN_CLAIMED_KEY_PREFIX}${campaignId}`,
			)
		) {
			setClaimStatus(ClaimStatus.BROWSER_LIMIT);
			setIsSwipesheetOpen(true);
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.SIGNUP_FAILED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.FAILURE_REASON]: intl.t(
					'CREATORS_CAMPAIGN.ANALYTICS.FAILURE_SIGNUP_LIMIT_REACHED',
				),
			});
			return;
		}

		if (!email || !EMAIL_REGEX.test(email)) {
			setEmailError(intl.t('CPUD_ERROR_EMAIL'));
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.SIGNUP_FAILED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.FAILURE_REASON]: intl.t(
					'CREATORS_CAMPAIGN.ANALYTICS.FAILURE_INVALID_EMAIL',
				),
			});
			return;
		}

		setEmailError(null);
		setIsLoading(true);
		try {
			const url = `${getApiBaseUrl()}${CREATORS_CAMPAIGN_API_PATH}/${encodeURIComponent(
				campaignId,
			)}/claim`;
			await fetch(url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ email }),
			});

			localStorageUtils.write(
				`${CREATORS_CAMPAIGN_CLAIMED_KEY_PREFIX}${campaignId}`,
				true,
			);
			localStorageUtils.write(
				CREATORS_CAMPAIGN_GLOBALLY_CLAIMED_KEY,
				true,
			);

			setClaimStatus(ClaimStatus.SUCCESS);
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.SIGNUP_SUCCESSFUL,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
			});
			onClaimSuccess?.();
		} catch (error: any) {
			if (error?.status === 409) {
				setClaimStatus(ClaimStatus.DUPLICATE);
			} else {
				setClaimStatus(ClaimStatus.ERROR);
			}
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.SIGNUP_FAILED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.FAILURE_REASON]:
					error?.status === 409
						? intl.t(
								'CREATORS_CAMPAIGN.ANALYTICS.FAILURE_DUPLICATE_EMAIL',
						  )
						: error?.message ||
						  intl.t('CREATORS_CAMPAIGN.ANALYTICS.FAILURE_UNKNOWN'),
			});
		} finally {
			setIsLoading(false);
			setIsSwipesheetOpen(true);
		}
	};

	const handleEmailChange = (value: string) => {
		setEmail(value);
		if (emailError) setEmailError(null);
	};

	const handleEmailBlur = () => {
		if (email) {
			trackCampaignEvent({
				eventName: ANALYTICS_EVENTS.CREATORS_CAMPAIGN.EMAIL_ENTERED,
				[ANALYTICS_PROPERTIES.CREATORS_CAMPAIGN.USER_EMAIL]: email,
			});
		}
	};

	const handleSwipesheetClose = () => {
		setIsSwipesheetOpen(false);
		setClaimStatus(null);
		setEmail('');
		setEmailError(null);
	};

	return (
		<>
			<Box
				className={cx(
					styles.heroSectionRoot,
					!isSlotAvailable && styles.heroSectionRootNoSlots,
				)}
			>
				<Box className={styles.heroSectionBackground}>
					<HeroBackground isSlotAvailable={isSlotAvailable} />
				</Box>
				<Conditional if={isSlotAvailable}>
					<SlotsAvailableHero
						email={email}
						emailError={emailError}
						isLoading={isLoading}
						signup={signup}
						creditAmount={creditAmount}
						onEmailChange={handleEmailChange}
						onEmailBlur={handleEmailBlur}
						onClaim={handleClaim}
					/>
				</Conditional>
				<Conditional if={!isSlotAvailable}>
					<NoSlotsAvailableHero campaignId={campaignId} />
				</Conditional>
			</Box>

			<Conditional if={showHowItWorks && isSlotAvailable && isAtTop}>
				<Text
					className={styles.howItWorksTitle}
					onClick={() =>
						document
							.getElementById(HOW_IT_WORKS_SECTION_ID)
							?.scrollIntoView({ behavior: 'smooth' })
					}
				>
					{intl.t('CREATORS_CAMPAIGN.HERO.HOW_IT_WORKS')}
				</Text>
			</Conditional>

			<Conditional if={isSlotAvailable && !isDesktop}>
				<OffersMarquee marqueeLabel={marqueeLabel} />
			</Conditional>

			<Conditional if={isSlotAvailable && !isDesktop}>
				<SignUpForm
					email={email}
					emailError={emailError}
					isLoading={isLoading}
					onEmailChange={handleEmailChange}
					onEmailBlur={handleEmailBlur}
					onClaim={handleClaim}
				/>
			</Conditional>

			<ClaimSwipesheet
				open={isSwipesheetOpen}
				claimStatus={claimStatus}
				onClose={handleSwipesheetClose}
				campaignId={campaignId}
				email={email}
				deepLink={deepLink}
				skipMinCartCheck={skipMinCartCheck}
			/>
		</>
	);
};
