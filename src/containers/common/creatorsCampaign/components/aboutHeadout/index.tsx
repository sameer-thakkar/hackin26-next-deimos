import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import { Box, Text } from '@headout/eevee';
import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';
import { cx } from '@headout/pixie/css';

import {
	ABOUT_EXPERIENCES_DESKTOP_URL,
	ABOUT_GLOBAL_REACH_DESKTOP_URL,
	ABOUT_GUESTS_SATISFACTION_DESKTOP_URL,
	ABOUT_TRUSTPILOT_DESKTOP_URL,
} from 'Containers/common/creatorsCampaign/constants';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

import { AboutCard } from './AboutCard';
import {
	ABOUT_CARD_ALT_TEXTS,
	ABOUT_CAROUSEL_SLIDE_WIDTH,
	getAboutCards,
} from './constants';
import { carouselOverrideStyles, styles } from './styles';
import { TrustpilotCard } from './TrustpilotCard';

const TrustpilotWidget = dynamic(
	() =>
		import(
			/* webpackChunkName: "TrustpilotWidgetDesktop" */ 'Containers/common/TrustpilotWidget'
		),
	{ ssr: false },
);

const ABOUT_HEADOUT_DESKTOP_ASSETS = {
	experiences: ABOUT_EXPERIENCES_DESKTOP_URL,
	globalReach: ABOUT_GLOBAL_REACH_DESKTOP_URL,
	guestsSatisfaction: ABOUT_GUESTS_SATISFACTION_DESKTOP_URL,
	trustpilot: ABOUT_TRUSTPILOT_DESKTOP_URL,
} as const;

export const AboutHeadout = () => {
	const isDesktop = PlatformUtils.isDesktop();

	const carouselItems = useMemo(() => {
		if (isDesktop) return [];
		const aboutCards = getAboutCards();
		return [
			...aboutCards.map((card, index) => (
				<AboutCard
					key={card.title}
					{...card}
					className={index === 0 ? styles.firstCard : ''}
				/>
			)),
			<TrustpilotCard key='trustpilot' />,
		];
	}, [isDesktop]);

	return (
		<>
			<Conditional if={isDesktop}>
				<Box className={styles.desktopContainer}>
					<Text className={styles.desktopSectionTitle}>
						{strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.TITLE}
					</Text>
					<Box className={styles.desktopCardsGrid}>
						{/* Left column: top row (experience + globalReach) + trustpilot */}
						<Box className={styles.desktopCardsLeft}>
							<Box className={styles.desktopCardsTopRow}>
								{/* Experience */}
								<Box className={styles.desktopCard}>
									<Image
										src={
											ABOUT_HEADOUT_DESKTOP_ASSETS.experiences
										}
										width={370}
										height={263}
										alt={ABOUT_CARD_ALT_TEXTS.experiences}
										className={styles.desktopCardBgImage}
									/>
									<Box
										className={
											styles.desktopCardTextOverlay
										}
									>
										<Text
											className={styles.desktopCardTitle}
										>
											{
												strings.CREATORS_CAMPAIGN
													.ABOUT_HEADOUT
													.EXPERIENCES_TITLE
											}
										</Text>
										<Text
											className={
												styles.desktopCardDescription
											}
										>
											{
												strings.CREATORS_CAMPAIGN
													.ABOUT_HEADOUT
													.EXPERIENCES_DESCRIPTION
											}
										</Text>
									</Box>
								</Box>

								{/* Global reach */}
								<Box className={styles.desktopCard}>
									<Image
										src={
											ABOUT_HEADOUT_DESKTOP_ASSETS.globalReach
										}
										width={370}
										height={263}
										alt={ABOUT_CARD_ALT_TEXTS.globalReach}
										className={styles.desktopCardBgImage}
									/>
									<Box
										className={
											styles.desktopCardTextOverlay
										}
									>
										<Text
											className={styles.desktopCardTitle}
										>
											{
												strings.CREATORS_CAMPAIGN
													.ABOUT_HEADOUT
													.COUNTRIES_TITLE
											}
										</Text>
										<Text
											className={cx(
												styles.desktopCardDescription,
												styles.desktopCardDescriptionConstrained,
											)}
										>
											{
												strings.CREATORS_CAMPAIGN
													.ABOUT_HEADOUT
													.COUNTRIES_DESCRIPTION
											}
										</Text>
									</Box>
								</Box>
							</Box>

							{/* Trustpilot */}
							<Box className={styles.desktopTrustpilotWrapper}>
								<Image
									src={
										ABOUT_HEADOUT_DESKTOP_ASSETS.trustpilot
									}
									width={772}
									height={207}
									alt={ABOUT_CARD_ALT_TEXTS.trustpilot}
									className={styles.desktopCardBgImage}
								/>
								<Box
									className={cx(
										styles.desktopCardTextOverlay,
										styles.desktopTrustpilotOverlay,
									)}
								>
									<Box className={styles.trustpilotBadge}>
										<TrustpilotWidget
											height='92px'
											isDesktop={false}
											subText=''
											theme='dark'
										/>
									</Box>
									<Text
										className={styles.desktopTrustpilotText}
									>
										{
											strings.CREATORS_CAMPAIGN
												.ABOUT_HEADOUT
												.TRUSTPILOT_DESCRIPTION
										}
									</Text>
								</Box>
							</Box>
						</Box>

						{/* Right column — guests */}
						<Box className={styles.desktopGuestsCard}>
							<Image
								src={
									ABOUT_HEADOUT_DESKTOP_ASSETS.guestsSatisfaction
								}
								width={396}
								height={502}
								alt={ABOUT_CARD_ALT_TEXTS.guestsSatisfaction}
								className={styles.desktopCardBgImage}
							/>
							<Box
								className={styles.desktopGuestsGradientOverlay}
							/>
							<Box className={styles.desktopCardTextOverlay}>
								<Text className={styles.desktopCardTitle}>
									{
										strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT
											.GUESTS_TITLE
									}
								</Text>
								<Text
									className={cx(
										styles.desktopCardDescription,
										styles.desktopCardDescriptionConstrained,
									)}
								>
									{
										strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT
											.GUESTS_DESCRIPTION
									}
								</Text>
							</Box>
						</Box>
					</Box>
				</Box>
			</Conditional>

			<Conditional if={!isDesktop}>
				<Box className={styles.aboutHeadoutContainer}>
					<Box className={styles.aboutHeadoutTitle}>
						<Text className={styles.aboutHeadoutTitleText}>
							{strings.CREATORS_CAMPAIGN.ABOUT_HEADOUT.TITLE}
						</Text>
					</Box>
					<ItemCarouselSection
						items={carouselItems}
						labels={{ seeAll: '' }}
						showSeeAll={false}
						showScrollArrows={false}
						slidesToShow={1}
						slideWidth={ABOUT_CAROUSEL_SLIDE_WIDTH}
						disableSnap={false}
						overrideStyles={carouselOverrideStyles}
					/>
				</Box>
			</Conditional>
		</>
	);
};
