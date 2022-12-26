import React, { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentPage, getDomainLogoConfig, getHost } from 'Utils/stateUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { isWhitelabel } from 'Utils/hostUtils';

import LinkWrapper from 'Components/common/linkWrapper';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import {
	ILogoSection,
	ILottieLogoSection,
	IMapStateToProps,
} from './interface';

import { PoweredByHeadout } from 'Assets/svg/header';

import { LogoWrapper, LottieWrapper } from './__style';
import { HOLIDAY_HEADER_LOGO_LOTTIE } from 'Constants/logo';
import { AnimationItem } from 'lottie-web';

const LottieLogoSection: React.FC<ILottieLogoSection> = props => {
	const lottieWebAnimationItemRef = useRef<AnimationItem>(null),
		lottieContainerRef = useRef<HTMLDivElement>(null),
		animationFrameCount = useRef<number>(0);

	const [isVisible, setVisible] = useState(false),
		[lottieFailed, setLottieFailed] = useState(false);

	const onDataReady = () => {
		props.hideHeadoutLogo();
		setVisible(true);
		lottieWebAnimationItemRef.current.play();

		animationFrameCount.current =
			lottieWebAnimationItemRef.current.getDuration(true);

		setInterval(() => {
			lottieWebAnimationItemRef.current.playSegments([
				57,
				animationFrameCount.current,
			]);
		}, 4500);
	};

	useEffect(() => {
		import('lottie-web')
			.then(lottieWebInstance => {
				lottieWebAnimationItemRef.current =
					lottieWebInstance.default.loadAnimation({
						autoplay: false,
						loop: false,
						path: HOLIDAY_HEADER_LOGO_LOTTIE,
						container: lottieContainerRef.current,
					});

				lottieWebAnimationItemRef.current.addEventListener(
					'data_ready',
					() => {
						setTimeout(() => {
							onDataReady();
						}, 2000);
					},
				);
			})
			.catch(err => {
				setLottieFailed(true);
			});
	}, []);

	if (lottieFailed) {
		return null;
	}

	return (
		<LottieWrapper setVisible={isVisible}>
			<div ref={lottieContainerRef} />
		</LottieWrapper>
	);
};

const LogoSection: React.FC<ILogoSection & IMapStateToProps> = ({
	logo,
	host,
	currentPage,
	clickUrl,
	linkProps,
	layout = 'fill',
	whitewash = true,
	forceFullyWhitewash = false,
	confirmationPageLogo = false,
	playHolidayAnimation = false,
}) => {
	const location = useRouter();
	const isWhitelabelHost = isWhitelabel({ host });
	const [showImage, setImageDisplay] = useState(true);

	const whitewashLogo =
		whitewash &&
		isBookingFlowPage({ currentPage, location }) &&
		PlatformUtils.isDesktop() &&
		host.startsWith('book.');

	const {
		logoUrl,
		showLogo = true,
		redirectUrl,
		showPoweredLogo,
		invertLogo,
	} = logo;
	const linkUrl = redirectUrl || clickUrl;

	const hideHeadoutLogo = useCallback(() => {
		setImageDisplay(false);
	}, []);

	if (!showLogo || !logoUrl) return null;

	const logoClassNames = classNames('logo-image-wrapper', {
		whitewash:
			whitewashLogo ||
			forceFullyWhitewash ||
			confirmationPageLogo ||
			invertLogo,
		'whitelabel-logo': isWhitelabelHost,
		'with-powered-by': showPoweredLogo,
	});

	return (
		<LinkWrapper
			className='logo-wrapper'
			url={linkUrl}
			href={linkUrl}
			linkProps={linkProps}
		>
			<LogoWrapper className='main-logo-wrapper'>
				<Conditional if={showImage}>
					<Image
						src={logoUrl}
						alt='logo'
						className={logoClassNames}
						useImg
						priority
						layout={layout}
					/>
				</Conditional>
				<Conditional if={playHolidayAnimation}>
					<LottieLogoSection hideHeadoutLogo={hideHeadoutLogo} />
				</Conditional>
				<Conditional if={showPoweredLogo}>
					<PoweredByHeadout className='powered-by-headout' />
				</Conditional>
			</LogoWrapper>
		</LinkWrapper>
	);
};

const mapStateToProps = (state): IMapStateToProps => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	logo: getDomainLogoConfig(state),
});

const Logo = connect(mapStateToProps, null)(LogoSection);

export default Logo;
