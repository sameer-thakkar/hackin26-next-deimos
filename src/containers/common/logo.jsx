import React from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';
import StateUtils, { getDomainLogoConfig } from 'Utils/stateUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import LinkWrapper from 'Components/common/linkWrapper';

const LogoSection = ({
	logo,
	host,
	currentPage,
	clickUrl,
	linkProps,
	isAmp = false,
	width,
	height,
	layout,
	whitewash = true,
	forceFullyWhitewash = false,
	confirmationPageLogo = false,
}) => {
	const location = useRouter();
	const whitewashLogo =
		whitewash &&
		isBookingFlowPage({ currentPage, location }) &&
		PlatformUtils.isDesktop() &&
		host.startsWith('book.');

	const { logoUrl, showLogo, showPoweredLogo, redirectUrl } = logo;

	const linkUrl = redirectUrl || clickUrl;

	if (!showLogo || !logoUrl) return null;

	const optimizedLogoURI = `${logoUrl}?w=300&h=50&fit=fill`;

	return (
		<LinkWrapper
			className='logo-wrapper'
			url={linkUrl}
			href={linkUrl}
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
						}
						${confirmationPageLogo ? 'whitewash' : ''}
						`}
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
	clickUrl: PropTypes.string.isRequired,
	linkProps: PropTypes.object,
	isAmp: PropTypes.bool,
	width: PropTypes.number,
	height: PropTypes.number,
	layout: PropTypes.string,
	whitewash: PropTypes.bool,
	forceFullyWhitewash: PropTypes.bool,
	logo: PropTypes.object.isRequired,
	confirmationPageLogo: PropTypes.bool,
};

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
	logo: getDomainLogoConfig(state),
});

const Logo = connect(mapStateToProps, null)(LogoSection);

export default Logo;
