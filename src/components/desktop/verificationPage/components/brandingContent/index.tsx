import { useSelector } from 'react-redux';
import Image from 'next/image';

import { Box, Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import { logoShineOverlayStyles } from 'Components/desktop/verificationPage/styles';

import { convertToMillions } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getGuestCount } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import HeadoutLogo from 'Static/svg/desktop/verificationBranding/headoutLogo.svg';

import { GradientFormattedMessage } from './GradientText';
import {
	commonTextStyles,
	curatedExperiencesTextAnimation,
	curatedExperiencesTextStyles,
	headoutBrandStyles,
	poweredByTextAndHeadoutBrandWrapperStyles,
	poweredByTextStyles,
	trustedByTextStyles,
	upcomingExperienceMessageTextStyles,
	upcomingExperienceMessageWrapperAnimation,
	worldwideExperiencesTextAnimation,
} from './style';

export const ExperienceLabel = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<Text as='p' className={cx(commonTextStyles, animationClassName)}>
		{strings.CONFIRMATION_PAGE_ANIMATION.THIS_EXPERIENCE_IS}
	</Text>
);

export const PoweredBySection = ({
	animationClassName,
}: {
	animationClassName: string;
}) => {
	const isMobile = !PlatformUtils.isDesktop();

	return (
		<Box
			as='div'
			className={cx(
				poweredByTextAndHeadoutBrandWrapperStyles,
				animationClassName,
			)}
		>
			<Text as='p' className={cx(commonTextStyles, poweredByTextStyles)}>
				{strings.CONFIRMATION_PAGE_ANIMATION.POWERED_BY}
			</Text>
			<Image
				src={HeadoutLogo}
				alt='Headout logo. Link to home.'
				className={headoutBrandStyles}
				width={isMobile ? 118 : 150}
				height={isMobile ? 24 : 23}
			/>
		</Box>
	);
};

export const CuratedExperiencesMessage = () => (
	<Text
		as='p'
		className={cx(
			commonTextStyles,
			curatedExperiencesTextStyles,
			curatedExperiencesTextAnimation,
		)}
	>
		<GradientFormattedMessage
			message={
				strings.CONFIRMATION_PAGE_ANIMATION.CURATED_EXPERIENCE_MESSAGE
			}
			gradientClassName={commonTextStyles}
		/>
	</Text>
);

const HeadoutLogoWithShine = () => {
	const isMobile = !PlatformUtils.isDesktop();

	return (
		<Box position='relative' display='inline-block'>
			<Image
				src={HeadoutLogo}
				className={css({
					marginLeft: '-space.3',
				})}
				alt='Headout logo. Link to home.'
				width={isMobile ? 190.17 : 234.42}
				height={isMobile ? 38.68 : 47.68}
			/>
			<Box as='span' className={logoShineOverlayStyles} />
		</Box>
	);
};

export const UpcomingExperienceMessage = () => {
	return (
		<Box
			as='div'
			display='flex'
			justifyContent='center'
			alignItems='center'
			flexDirection='column'
			position='absolute'
			gap='space.12'
			className={upcomingExperienceMessageWrapperAnimation}
		>
			<HeadoutLogoWithShine />
			<Text
				as='p'
				className={cx(
					commonTextStyles,
					upcomingExperienceMessageTextStyles,
				)}
			>
				{strings.CONFIRMATION_PAGE_ANIMATION.FOR_YOUR_NEXT_EXPERIENCE}
			</Text>
		</Box>
	);
};

export const WorldwideExperiencesMessage = () => {
	const guestCount = useSelector(state => getGuestCount(state));
	const formattedGuestCount = convertToMillions(guestCount);

	return (
		<Text
			as='p'
			className={cx(
				commonTextStyles,
				curatedExperiencesTextStyles,
				worldwideExperiencesTextAnimation,
			)}
		>
			<GradientFormattedMessage
				message={strings.formatString(
					strings.CONFIRMATION_PAGE_ANIMATION
						.WORLD_WIDE_EXPERIENCES_MESSAGE,
					formattedGuestCount,
				)}
				gradientClassName={commonTextStyles}
			/>
		</Text>
	);
};

export const TrustMetricsMessage = () => {
	const guestCount = useSelector(state => getGuestCount(state));
	const formattedGuestCount = convertToMillions(guestCount);

	return (
		<Text as='p' className={cx(commonTextStyles, trustedByTextStyles)}>
			<GradientFormattedMessage
				message={strings.formatString(
					strings.CONFIRMATION_PAGE_ANIMATION.TRUST_METRICS_MESSAGE,
					formattedGuestCount,
				)}
				gradientClassName={commonTextStyles}
			/>
		</Text>
	);
};
