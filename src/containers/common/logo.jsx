import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import StateUtils from 'Utils/stateUtils';
import {
	defaultLogo,
	getLogo,
	getLogoUrl,
	domainsWithDefaultLogo,
} from 'Constants/logo';
import {
	getRedirectUrlForRestrictedDomain,
	isExternalWhitelabel,
	isNonHeadoutWhitelabel,
} from 'Utils/hostUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import LinkWrapper from 'Components/core/common/linkWrapper';

const LogoSection = ({
	host,
	currentPage,
	location,
	clickUrl,
	linkProps,
	isAmp = false,
	width,
	height,
	layout,
	whitewash = true,
}) => {
	const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
	const showDefaultLogo = domainsWithDefaultLogo.includes(host);
	if (
		isNonHeadoutWhitelabelHost &&
		getLogo({ host }) === defaultLogo &&
		!showDefaultLogo
	) {
		return null;
	}
	const whitewashLogo =
		whitewash &&
		isBookingFlowPage({ currentPage, location }) &&
		PlatformUtils.isDesktop() &&
		(!isExternalWhitelabel({ host }) || host.startsWith('book.'));

	const externalRedirectUrl = getRedirectUrlForRestrictedDomain({ host });
	const url = externalRedirectUrl || clickUrl;
	const logoUrl = getLogoUrl({ host });
	return (
		<LinkWrapper
			className='logo-wrapper'
			url={url}
			isExternalLink={!!externalRedirectUrl}
			linkProps={linkProps}
		>
			<div className='main-logo-wrapper'>
				{isAmp ? (
					<amp-img
						src={logoUrl}
						width={width}
						height={height}
						layout={layout}
					/>
				) : (
					<img
						src={logoUrl}
						className={`logo-image-wrapper ${
							whitewashLogo ? 'whitewash' : ''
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
};

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
});

const Logo = connect(mapStateToProps, null)(LogoSection);
export default Logo;
