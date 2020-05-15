import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import StateUtils, { getDomainLogoConfig } from 'Utils/stateUtils';
import {
	getRedirectUrlForRestrictedDomain,
	isExternalWhitelabel,
} from 'Utils/hostUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import LinkWrapper from 'Components/core/common/linkWrapper';

const LogoSection = ({
	logo,
	host,
	currentPage,
	router: location,
	clickUrl,
	linkProps,
	isAmp = false,
	width,
	height,
	layout,
	whitewash = true,
	forceFullyWhitewash = false,
}) => {
	const whitewashLogo =
		whitewash &&
		isBookingFlowPage({ currentPage, location }) &&
		PlatformUtils.isDesktop() &&
		(!isExternalWhitelabel({ host }) || host.startsWith('book.'));

	const externalRedirectUrl = getRedirectUrlForRestrictedDomain({ host });
	const linkUrl = externalRedirectUrl || clickUrl;

	const { logoUrl, showLogo, showPoweredLogo } = logo;

	if (!showLogo || !logoUrl) return null;

	const optimizedLogoURI = `${logoUrl}?w=300&h=50&fit=fill`;

	return (
		<LinkWrapper
			className='logo-wrapper'
			url={linkUrl}
			href={linkUrl}
			isExternalLink={!!externalRedirectUrl}
			linkProps={linkProps}
		>
			<div className='main-logo-wrapper'>
				{isAmp ? (
					<amp-img
						src={optimizedLogoURI}
						width={width}
						height={height}
						layout={layout}
					/>
				) : (
					<img
						src={optimizedLogoURI}
						className={`logo-image-wrapper ${
							whitewashLogo ||
							(showPoweredLogo && PlatformUtils.isDesktop()) ||
							forceFullyWhitewash
								? 'whitewash'
								: ''
						}`}
						alt='logo'
					/>
				)}
			</div>
		</LinkWrapper>
	);
};

LogoSection.propTypes = {
	host: PropTypes.string.isRequired,
	currentPage: PropTypes.string.isRequired,
	location: PropTypes.object.isRequired,
	clickUrl: PropTypes.string.isRequired,
	linkProps: PropTypes.object,
	isAmp: PropTypes.bool,
	width: PropTypes.number,
	height: PropTypes.number,
	layout: PropTypes.string,
	whitewash: PropTypes.bool,
	forceFullyWhitewash: PropTypes.bool,
	logo: PropTypes.object.isRequired,
};

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
	logo: getDomainLogoConfig(state),
});

const Logo = withRouter(connect(mapStateToProps, null)(LogoSection));
export default Logo;
