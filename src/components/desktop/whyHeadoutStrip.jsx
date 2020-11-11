import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import EmbedSvg from '../common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import PlatformUtils from 'Utils/platformUtils';
import TrustSvg from 'Static/svg/trust.svg';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { getHost, getDomainConfig } from 'Utils/stateUtils';

import { TrustpilotStarsSvg } from 'Assets/svg/trust';

class WhyHeadoutStrip extends React.Component {
	static propTypes = {
		footerMode: PropTypes.bool,
		host: PropTypes.string.isRequired,
		location: PropTypes.object.isRequired,
		showWhyHeadoutBlock: PropTypes.bool.isRequired,
	};

	getWhyBlock = (symbol, title, description) => {
		return (
			<div className='why-block'>
				<EmbedSvg
					className='block-svg'
					path={TrustSvg}
					symbolID={symbol}
				/>
				<LSpan className='block-title'>{title}</LSpan>
				<LSpan className='block-description'>{description}</LSpan>
			</div>
		);
	};

	shouldHideStrip = () => {
		const { router: location, host, showWhyHeadoutBlock } = this.props;
		return (
			host.startsWith('book.') ||
			!showWhyHeadoutBlock ||
			doesCurrentRouteIncludeString('svg-variant', location) ||
			doesCurrentRouteIncludeString('seatmap-variant', location) ||
			doesCurrentRouteIncludeString('help', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location) ||
			doesCurrentRouteIncludeString('bilink-generator', location)
		);
	};

	render() {
		if (!PlatformUtils.isDesktop() || this.shouldHideStrip()) {
			return null;
		}
		const trustpilotSubsection = (
			<div className='trustpilot-stars'>
				<span className='trustpilot-stars-text'>{'4.4/5'}</span>
				<TrustpilotStarsSvg className='block-svg' />
			</div>
		);
		return (
			<div className='why-headout-strip-container'>
				<LSpan className='title'>{strings.GWHS_TITLE_DESKTOP}</LSpan>
				<hr className='title-separator' />
				<div className='content'>
					{this.getWhyBlock(
						'medal',
						strings.GWHS_ITEMS_DESKTOP[0].title,
						strings.GWHS_ITEMS_MOBILE[0].description,
					)}
					<hr className='vertical-separator' />
					{this.getWhyBlock(
						'trustpilot-logo',
						trustpilotSubsection,
						strings.GWHS_ITEMS_MOBILE[1].description,
					)}
					<hr className='vertical-separator' />
					{this.getWhyBlock(
						'feature-media',
						strings.GWHS_ITEMS_DESKTOP[2].title,
						strings.GWHS_ITEMS_DESKTOP[2].description,
					)}
					<hr className='vertical-separator' />
					{this.getWhyBlock(
						'customer-support-logo',
						strings.GWHS_ITEMS_DESKTOP[3].title,
						strings.GWHS_ITEMS_DESKTOP[3].description,
					)}
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => ({
	host: getHost(state),
	showWhyHeadoutBlock: getDomainConfig(state, ['showWhyHeadoutBlock']),
});

export default withRouter(connect(mapStateToProps, null)(WhyHeadoutStrip));
