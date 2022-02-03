import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import classNames from 'classnames';
import { useAmp } from 'next/amp';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentPage, getDomainLogoConfig, getHost } from 'Utils/stateUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { isWhitelabel } from 'Utils/hostUtils';

import LinkWrapper from 'Components/common/linkWrapper';
import Conditional from 'Components/common/conditional';

import { PoweredByHeadout } from 'Assets/svg/header';

const LogoWrapper = styled.div`
	display: flex;
	column-gap: 1rem;
	align-items: center;

	img {
		width: 15.3rem;

		&.whitewash {
			filter: brightness(0) invert(1);
		}
	}

	.whitelabel-logo {
		height: 3.2rem;
		width: auto;
	}
	.powered-by-headout {
		height: 3.2rem;
		width: auto;
	}
`;

const LogoSection = ({
	logo,
	host,
	currentPage,
	clickUrl,
	linkProps,
	ampWidth,
	ampHeight,
	layout,
	whitewash = true,
	forceFullyWhitewash = false,
	confirmationPageLogo = false,
}) => {
	const location = useRouter();
	const amp = useAmp();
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

	const optimizedLogoURI = `${logoUrl}?w=300&h=50&fit=fill`;

	const logoClassNames = classNames('logo-image-wrapper', {
		whitewash:
			whitewashLogo ||
			forceFullyWhitewash ||
			confirmationPageLogo ||
			invertLogo,
		'whitelabel-logo': isWhitelabelHost,
	});

	return (
		<LinkWrapper
			className='logo-wrapper'
			url={linkUrl}
			href={linkUrl}
			linkProps={linkProps}
		>
			<LogoWrapper className='main-logo-wrapper'>
				{amp ? (
					<amp-img
						src={optimizedLogoURI}
						width={ampWidth}
						height={ampHeight}
						layout={layout}
					/>
				) : (
					<img
						src={optimizedLogoURI}
						className={logoClassNames}
						alt='logo'
					/>
				)}
				<Conditional if={showPoweredLogo}>
					<PoweredByHeadout className='powered-by-headout' />
				</Conditional>
			</LogoWrapper>
		</LinkWrapper>
	);
};

LogoSection.propTypes = {
	host: PropTypes.string,
	currentPage: PropTypes.string,
	clickUrl: PropTypes.string,
	linkProps: PropTypes.object,
	ampWidth: PropTypes.number,
	ampHeight: PropTypes.number,
	layout: PropTypes.string,
	whitewash: PropTypes.bool,
	forceFullyWhitewash: PropTypes.bool,
	logo: PropTypes.object,
	confirmationPageLogo: PropTypes.bool,
};

const mapStateToProps = state => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	logo: getDomainLogoConfig(state),
});

const Logo = connect(mapStateToProps, null)(LogoSection);

export default Logo;
