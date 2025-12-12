import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

import { Button, Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { css } from '@headout/pixie/css';

import SkeletonLoader from 'Components/common/skeletonLoader';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getUser, getUserFetchStatus } from 'Utils/stateUtils';
import { isSignedIn } from 'Utils/userUtils';

import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { SIGN_IN_BANNER_IMAGE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

export const SignInBanner = () => {
	const dispatch = useDispatch();
	const router = useRouter();
	const isMobile = !PlatformUtils.isDesktop();
	const user = useSelector(getUser);
	const isUserLoading = useSelector(getUserFetchStatus);

	const cookies = Cookies.get();
	const shouldBeSignedIn = isSignedIn(cookies);

	const handleCTAClick = () => {
		if (user) {
			router.push('/profile/booking');
		} else {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SIGN_IN_INITIATED,
			});
			dispatch(openLoginModal());
		}
	};

	if (isUserLoading || (shouldBeSignedIn && !user)) {
		return (
			<div className={signInBannerStyle}>
				<div className='banner-content'>
					<div className='banner-text'>
						<SkeletonLoader
							width={isMobile ? '200px' : '300px'}
							height='24px'
							margin='0 0 8px 0'
						/>
						<SkeletonLoader
							width={isMobile ? '150px' : '250px'}
							height='16px'
							margin='0 0 16px 0'
						/>
						<SkeletonLoader width='120px' height='32px' />
					</div>
					<SkeletonLoader
						width={isMobile ? '140px' : '280px'}
						height={isMobile ? '140px' : '176px'}
						margin='0'
					/>
				</div>
			</div>
		);
	}

	return (
		<div className={signInBannerStyle}>
			<div className='banner-content'>
				<div className='banner-text'>
					<Text className='banner-heading'>
						{strings.SIGN_IN_BANNER.HEADING}
					</Text>
					<Text className='banner-subtext'>
						{user
							? strings.SIGN_IN_BANNER.MY_BOOKINGS_SUBTEXT
							: strings.SIGN_IN_BANNER.SUBTEXT}
					</Text>
					<Button
						as='button'
						size='small'
						primaryText={
							user
								? strings.SIGN_IN_BANNER.MY_BOOKINGS
								: strings.SIGN_IN_BANNER.BUTTON
						}
						className={`banner-signin-btn`}
						onClick={handleCTAClick}
					/>
				</div>
				<Image
					url={SIGN_IN_BANNER_IMAGE_URL.DESKTOP}
					mobileUrl={SIGN_IN_BANNER_IMAGE_URL.MOBILE}
					alt='Sign in banner'
					isMobile={isMobile}
					className='banner-image'
				/>
			</div>
		</div>
	);
};

const signInBannerStyle = css({
	width: '100%',
	maxWidth: '75rem',
	margin: '2rem auto 0 auto',
	padding: '0 0 0 1.5rem',
	height: '176px',
	background:
		'linear-gradient(96deg, token(colors.core.primary.white) 0.68%, #E2F6FF 106.25%)',
	borderRadius: '16px',
	position: 'relative',
	'&::before': {
		content: '""',
		position: 'absolute',
		inset: 0,
		padding: '1px',
		borderRadius: '16px',
		background: 'linear-gradient(180deg, #E0F6FF 0%, #A5E5FF 100%)',
		WebkitMask:
			'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
		WebkitMaskComposite: 'xor',
		maskComposite: 'exclude',
		pointerEvents: 'none',
	},
	display: 'flex',
	alignItems: 'center',
	'& .banner-content': {
		display: 'flex',
		width: '100%',
		alignItems: 'center',
		justifyContent: 'space-between',
		height: '100%',
		gap: 16,
	},
	'& .banner-text': {
		display: 'flex',
		flexDirection: 'column',
		justifyContent: 'center',
		flexShrink: 1,
		flexGrow: 0,
	},
	'& .banner-heading': {
		textStyle: 'display.small',
		color: 'Color/Semantic/Surface dark/black',
		marginBottom: '2px',
	},
	'& .banner-subtext': {
		textStyle: 'ui.label.medium',
		color: 'Color/Semantic/Text/grey-2',
	},
	'& .banner-signin-btn': {
		maxWidth: '120px',
		width: 'fit-content',
		marginTop: '1.125rem',
	},
	'& .banner-image': {
		width: '450px',
		objectFit: 'contain',
		marginTop: '-25px',
		height: 'calc(100% + 25px)',
		flexShrink: 0,
	},
	'& .banner-link': {
		color: 'semantic.text.candy',
		textDecoration: 'underline',
		'&:hover': {
			opacity: 0.8,
		},
	},
	'@media (max-width: 768px)': {
		height: 'fit-content',
		padding: '1rem 0 1rem 1rem',
		margin: 0,
		marginTop: 0,
		maxWidth: '100%',
		border: 'none',
		borderRadius: '0',
		'&::before': {
			display: 'none',
		},
		'& .banner-content': {
			gap: 0,
			'& .banner-heading': {
				textStyle: 'heading.regular',
			},
			'& .banner-subtext': {
				textStyle: 'ui.label.small',
				maxWidth: '210px',
			},
			'& .banner-image': {
				width: 142,
				height: 120,
				marginBottom: -50,
			},
			'& .banner-image > img': {
				objectFit: 'contain',
			},
		},
	},
});
