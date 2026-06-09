import React from 'react';
import classNames from 'classnames';
import { useZStore } from 'Zustand/ZustandProvider';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LinkWrapper from 'Components/common/linkWrapper';

import { PoweredByHeadout } from 'Assets/svg/header/PoweredByHeadout';

import { useAppSelector } from 'Hooks/useAppSelector';
import { isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentPage, getDomainLogoConfig, getHost } from 'Utils/stateUtils';
import { isRootLikePublicPath } from 'Utils/urlUtils';

import { PAGE_TYPE } from 'Constants/constants';

import { LogoWrapper } from './__style';
import type { ILogoSection, IMapStateToProps } from './interface';

const LOGO_DIMENSIONS = {
	MOBILE: {
		width: 112.5,
		height: 18,
	},
	DESKTOP: {
		width: 153,
		height: 24,
	},
};
const DEFAULT_LOGO_CONFIG = {
	logoUrl: 'https://cdn-imgix-open.headout.com/logo/svg/Headout_purps.svg',
	showLogo: true,
	showPoweredLogo: false,
	invertLogo: false,
	redirectUrl: '/',
};

const isHomeLikeLogoTarget = isRootLikePublicPath;

const LogoSection: React.FC<
	React.PropsWithChildren<ILogoSection & IMapStateToProps>
> = ({
	logo,
	host,
	currentPage,
	clickUrl,
	linkProps,
	layout = 'fill',
	forceFullyWhitewash = false,
	opaqueBgOnWhitewash = false,
	resetCurrentCityOnClick = false,
}) => {
	const changeCity = useZStore(state => state.changeCity);
	const isWhitelabelHost = isWhitelabel({ host });
	const {
		logoUrl,
		showLogo = true,
		redirectUrl,
		showPoweredLogo,
		invertLogo,
	} = {
		...DEFAULT_LOGO_CONFIG,
		...(logo ?? {}),
	};
	const configuredLinkUrl = redirectUrl || clickUrl;
	const linkUrl = resetCurrentCityOnClick
		? clickUrl || configuredLinkUrl
		: configuredLinkUrl;
	const shouldResetCurrentCity =
		resetCurrentCityOnClick || isHomeLikeLogoTarget(linkUrl);

	if (!showLogo || !logoUrl) return null;

	const logoClassNames = classNames('logo-image-wrapper', {
		whitewash: forceFullyWhitewash || invertLogo,
		'whitelabel-logo': isWhitelabelHost,
		'with-powered-by': showPoweredLogo,
		'logo-opaque-bg': opaqueBgOnWhitewash && forceFullyWhitewash,
	});

	const logoDimensions = !isWhitelabelHost
		? PlatformUtils.isDesktop()
			? LOGO_DIMENSIONS.DESKTOP
			: LOGO_DIMENSIONS.MOBILE
		: {};

	// Full document navigation: (1) error page must drop stale error state;
	// (2) logo → home must re-run `pages/index` GSSP like a fresh load — client
	// `Link` hits `x-nextjs-data` / in-site detection and skips city redirect
	// + leaves `__NEXT_DATA` out of sync with Redux/Zustand (see pages/index).
	const isOnErrorPage = currentPage === PAGE_TYPE.ERROR;
	const shouldForceReload =
		isOnErrorPage ||
		(isHomeLikeLogoTarget(linkUrl) && shouldResetCurrentCity);
	const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
		linkProps?.onClick?.(event);
		if (event.defaultPrevented) {
			return;
		}

		if (shouldResetCurrentCity) {
			void changeCity({ cityCode: null });
		}
	};

	return (
		<LinkWrapper
			className='logo-wrapper'
			url={linkUrl}
			linkProps={{
				...linkProps,
				onClick: handleLogoClick,
			}}
			forceReload={shouldForceReload}
		>
			<LogoWrapper className='main-logo-wrapper'>
				<Image
					src={logoUrl}
					alt='Headout logo. Link to home.'
					className={logoClassNames}
					useImg={isWhitelabelHost}
					priority
					layout={layout}
					{...logoDimensions}
				/>
				<Conditional if={showPoweredLogo}>
					<PoweredByHeadout className='powered-by-headout' />
				</Conditional>
			</LogoWrapper>
		</LinkWrapper>
	);
};

const mapStateToProps = (state: any): IMapStateToProps => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	logo: getDomainLogoConfig(state),
});

const Logo = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <LogoSection {...ownProps} {...stateProps} />;
};

export default Logo;
