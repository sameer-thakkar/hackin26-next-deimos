import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Box, Button, Icon, Text } from '@headout/eevee';
import { Swiper } from '@headout/espeon/components/common/CustomSwiper';
import { ReviewCard } from '@headout/espeon/components/ReviewsSection';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import AppleRatings from 'Assets/svg/dexPn/AppleRatings';
import AskQuestionsIcon from 'Assets/svg/dexPn/AskQuestionsIcon';
import AwardIcon from 'Assets/svg/dexPn/AwardIcon';
import CinematicAudioIcon from 'Assets/svg/dexPn/CinematicAudioIcon';
import Dex from 'Assets/svg/dexPn/Dex';
import FunCharactersIcon from 'Assets/svg/dexPn/FunCharactersIcon';

import { getReviewCardStrings } from 'Utils/reviewUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	DEX_QUERY_PARAM_DEEPLINK_URL,
	DEX_QUERY_PARAM_INVITE_CODE,
	HARDCODED_REVIEWS,
} from './constants';
import {
	blobPeachStyles,
	blobPinkStyles,
	bottomBarButtonStyles,
	bottomBarRecipe,
	copyButtonStyles,
	desktopOverlayStyles,
	dexPnStyles,
	heroImageWrapperStyles,
	inviteCodeRowStyles,
	inviteCodeTextRecipe,
} from './styles';

const DexRiveAnimation = dynamic(
	() =>
		import(
			/* webpackChunkName: "dex-rive-animation" */ './dexRiveAnimation'
		),
	{ ssr: false },
);

const DexPnPage = () => {
	const intl = useIntlAdapter();
	const { query } = useRouter();

	const handleCopyCode = useCallback(
		async (code: string) => {
			try {
				await navigator.clipboard.writeText(code);
			} catch {
				// clipboard API unavailable or permission denied — proceed to show confirmation anyway
			}
			notify.showConfirmation({
				text: intl.t('DEX_PN_PAGE.INVITE_CODE_COPIED'),
				timeout: 2400,
			});
		},
		[intl],
	);

	const features = useMemo(
		() => [
			{
				icon: CinematicAudioIcon,
				text: intl.t('DEX_PN_PAGE.FEATURE_CINEMATIC_AUDIO'),
			},
			{
				icon: AskQuestionsIcon,
				text: intl.t('DEX_PN_PAGE.FEATURE_ASK_QUESTIONS'),
			},
			{
				icon: FunCharactersIcon,
				text: intl.t('DEX_PN_PAGE.FEATURE_FUN_CHARACTERS'),
			},
		],
		[intl],
	);

	const beforeYouGoTips = useMemo(
		() => [
			intl.t('DEX_PN_PAGE.TIP_DOWNLOAD'),
			intl.t('DEX_PN_PAGE.TIP_HEADPHONES'),
		],
		[intl],
	);

	const deeplinkUrl =
		typeof query[DEX_QUERY_PARAM_DEEPLINK_URL] === 'string'
			? query[DEX_QUERY_PARAM_DEEPLINK_URL]
			: undefined;
	const inviteCode =
		typeof query[DEX_QUERY_PARAM_INVITE_CODE] === 'string'
			? query[DEX_QUERY_PARAM_INVITE_CODE]
			: undefined;

	const styles = dexPnStyles();
	const [showBottomBar, setShowBottomBar] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => setShowBottomBar(true), 400);
		return () => clearTimeout(timer);
	}, []);

	return (
		<>
			<Box
				className={desktopOverlayStyles}
				role='alert'
				aria-live='polite'
			>
				<Text>{intl.t('DEX_PN_PAGE.DESKTOP_ONLY_MESSAGE')}</Text>
			</Box>
			<Box className={styles.wrapper}>
				<Box className={blobPeachStyles} />
				<Box className={blobPinkStyles} />
				<Box className={styles.heroSection}>
					<Box className={styles.heroHeader}>
						<Text as='h2' className={styles.heroTitle}>
							{intl.t('DEX_PN_PAGE.HERO_TITLE')}
						</Text>
						<Box className={heroImageWrapperStyles}>
							<Dex className={styles.heroImage} />
							<DexRiveAnimation />
						</Box>
					</Box>
					<Box className={styles.featureList}>
						{features.map(feature => (
							<Box
								key={feature.text}
								className={styles.featureItem}
							>
								<feature.icon className={styles.featureIcon} />
								<Text className={styles.featureText}>
									{feature.text}
								</Text>
							</Box>
						))}
					</Box>
				</Box>
				<Box className={styles.reviewsSection}>
					<Box className={styles.reviewsHeader}>
						<AppleRatings />
						<Box className={styles.divider} />
						<Box className={styles.ratedHighlyWrapper}>
							<AwardIcon />
							<Text className={styles.ratedHighlyText}>
								{intl.t('DEX_PN_PAGE.RATED_HIGHLY')}
								<br />
								{intl.t('DEX_PN_PAGE.RATED_HIGHLY_LINE2')}
							</Text>
							<AwardIcon className={styles.awardIconFlipped} />
						</Box>
					</Box>
					<Swiper
						slidesToShow={1.5}
						autoPlay
						autoPlayTimeMs={3000}
						loop
						allowLoopOnMobile
						isMobile
						nextPrevControls='hide'
						slideGap='12px'
						scrollEdgeInset='16px'
					>
						{HARDCODED_REVIEWS.map(review => (
							<Box
								key={review.id}
								className={styles.reviewCardWrapper}
							>
								<ReviewCard
									{...review}
									lang='en'
									isMobile
									strings={getReviewCardStrings(intl)}
								/>
							</Box>
						))}
					</Swiper>
				</Box>
				<Box className={styles.infoCard}>
					<Text className={styles.infoTitle}>
						{intl.t('DEX_PN_PAGE.BEFORE_YOU_GO_TITLE')}
					</Text>
					<Box className={styles.infoBulletList}>
						{beforeYouGoTips.map(tip => (
							<Box key={tip} className={styles.infoBulletItem}>
								<Box
									as='span'
									className={styles.infoBulletDot}
								/>
								<Text className={styles.infoBulletText}>
									{tip}
								</Text>
							</Box>
						))}
					</Box>
				</Box>
			</Box>
			<Box
				className={bottomBarRecipe({
					visible: showBottomBar && !!(deeplinkUrl ?? inviteCode),
				})}
			>
				<Conditional if={!!deeplinkUrl}>
					<Box className={bottomBarButtonStyles}>
						<Button
							as='anchor'
							href={deeplinkUrl ?? ''}
							primaryText={intl.t('DEX_PN_PAGE.DOWNLOAD_CTA')}
						/>
					</Box>
				</Conditional>
				<Conditional if={!!inviteCode}>
					<button
						className={inviteCodeRowStyles}
						onClick={() => handleCopyCode(inviteCode ?? '')}
						aria-label='Copy invite code'
					>
						<Text className={inviteCodeTextRecipe()}>
							{intl.t('DEX_PN_PAGE.INVITE_CODE_LABEL')}{' '}
							<Text
								as='span'
								className={inviteCodeTextRecipe({
									bold: true,
								})}
							>
								{inviteCode}
							</Text>
						</Text>
						<Box as='span' className={copyButtonStyles}>
							<Icon iconName='Copy' />
						</Box>
					</button>
				</Conditional>
			</Box>
		</>
	);
};

export default DexPnPage;
