import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import TrustSvg from '../../../static/svg/trust.svg';

class WhyHeadoutStrip extends React.Component {
	static propTypes = {
		footerMode: PropTypes.bool,
		host: PropTypes.string.isRequired,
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

	render() {
		const { host } = this.props;
		const feefoStarsSvg = (
			<div className='trustpilot-stars'>
				<span className='trustpilot-stars-text'>{'4.4/5'}</span>
				<EmbedSvg
					className='block-svg'
					path={TrustSvg}
					symbolID='trustpilot-stars'
				/>
			</div>
		);
		const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
		if (isNonHeadoutWhitelabelHost) {
			return null;
		}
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
						feefoStarsSvg,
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

export default WhyHeadoutStrip;
