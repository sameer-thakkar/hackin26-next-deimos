import Image from 'next/image';

import { cx } from '@headout/pixie/css';

import PlatformUtils from 'Utils/platformUtils';

import { GlobalExperiences } from 'Static/svg/desktop/verificationBranding/globalExperiences';
import { LandmarkBuildings } from 'Static/svg/desktop/verificationBranding/landmarkBuildings';
import { LovedExperiences } from 'Static/svg/desktop/verificationBranding/lovedExperiences';
import StarRatingIcon from 'Static/svg/desktop/verificationBranding/star-rating.svg';
import { TravelDestination } from 'Static/svg/desktop/verificationBranding/travelDestination';
import UserIcon from 'Static/svg/desktop/verificationBranding/user.svg';

import { iconsStyle } from './style';

const isMobile = !PlatformUtils.isDesktop();

export const TravelDestinationsBottomLeftIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<TravelDestination
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 69 : 80}
		width={isMobile ? 69 : 80}
	/>
);

export const LandmarkBuildingsTopLeftIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<LandmarkBuildings
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 69 : 80}
		width={isMobile ? 69 : 80}
	/>
);

export const GlobalExperiencesTopRightIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<GlobalExperiences
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 69 : 80}
		width={isMobile ? 69 : 80}
	/>
);

export const LovedExperiencesBottomLeftIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<LovedExperiences
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 60 : 72}
		width={isMobile ? 60 : 72}
	/>
);

export const UserTopLeftIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<Image
		src={UserIcon}
		alt='user Icon'
		objectFit='contain'
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 60 : 72}
		width={isMobile ? 60 : 72}
		priority
	/>
);

export const StarRatingTopRightIcon = ({
	animationClassName,
}: {
	animationClassName: string;
}) => (
	<Image
		src={StarRatingIcon}
		alt='star rating Icon'
		objectFit='contain'
		className={cx(iconsStyle, animationClassName)}
		height={isMobile ? 60 : 72}
		width={isMobile ? 60 : 72}
		priority
	/>
);
