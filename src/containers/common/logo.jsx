import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import StateUtils from 'Utils/stateUtils';
import { defaultLogo, getLogo, getLogoUrl } from 'Constants/logo';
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
}) => {
	const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
	if (isNonHeadoutWhitelabelHost && getLogo({ host }) === defaultLogo) {
		return null;
	}
	const whitewashLogo =
		isBookingFlowPage({ currentPage, location }) &&
		PlatformUtils.isDesktop() &&
		(!isExternalWhitelabel({ host }) || host.startsWith('book.'));
	const externalRedirectUrl = getRedirectUrlForRestrictedDomain({ host });
	const url = externalRedirectUrl || clickUrl;
	return (
		<LinkWrapper
			className='logo-wrapper block'
			url={url}
			isExternalLink={!!externalRedirectUrl}
			linkProps={linkProps}
		>
			<div className='main-logo-wrapper'>
				{isAmp ? (
					<amp-img
						src={getLogoUrl({ host })}
						width={width}
						height={height}
						layout={layout}
					/>
				) : (
					<img
						src={getLogoUrl({ host })}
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
};

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
});

const Logo = withRouter(
	connect(
		mapStateToProps,
		null,
	)(LogoSection),
);

export default Logo;
