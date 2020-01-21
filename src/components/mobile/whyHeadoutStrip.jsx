import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import TrustSvg from '../../../static/svg/trust';

class WhyHeadoutStrip extends React.PureComponent {
	static propTypes = {
		footerMode: PropTypes.bool,
		host: PropTypes.string.isRequired,
	};

	getWhyBlock(svg, title, description) {
		return (
			<div className='why-block'>
				<EmbedSvg
					className='block-svg'
					path={TrustSvg}
					symbolID={svg}
				/>
				<span className='block-title'>{title}</span>
				<span className='block-description'>{description}</span>
			</div>
		);
	}
	render() {
		const { host } = this.props;
		const trustpilotStarsSvg = (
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
				<span className='title'>{strings.GWHS_TITLE_MOBILE}</span>
				<div className='content'>
					{this.getWhyBlock(
						'medal',
						strings.GWHS_ITEMS_MOBILE[0].title,
						strings.GWHS_ITEMS_MOBILE[0].description,
					)}
					{this.getWhyBlock(
						'trustpilot-logo',
						trustpilotStarsSvg,
						strings.GWHS_ITEMS_MOBILE[1].description,
					)}
					{this.getWhyBlock(
						'apple-logo',
						strings.GWHS_ITEMS_MOBILE[2].title,
						strings.GWHS_ITEMS_MOBILE[2].description,
					)}
				</div>
			</div>
		);
	}
}

export default WhyHeadoutStrip;
