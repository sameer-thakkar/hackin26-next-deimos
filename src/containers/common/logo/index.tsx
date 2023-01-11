import React, { useCallback, useState } from 'react';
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

import { ILogoSection, IMapStateToProps } from './interface';

import { PoweredByHeadout } from 'Assets/svg/header';

import { LogoWrapper } from './__style';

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
}) => {
	const location = useRouter();
	const isWhitelabelHost = isWhitelabel({ host });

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
				<Image
					src={logoUrl}
					alt='logo'
					className={logoClassNames}
					useImg
					priority
					layout={layout}
				/>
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
