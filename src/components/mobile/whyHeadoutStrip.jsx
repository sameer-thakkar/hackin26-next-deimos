import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

class WhyHeadoutStrip extends React.PureComponent {
	static propTypes = {
		footerMode: PropTypes.bool,
		host: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.bookingFlowSvgs = require('Static/svg/trust.svg');
	}
	getWhyBlock(svg, title, description) {
		return (
			<div className='why-block'>
				<EmbedSvg
					className='block-svg'
					path={this.bookingFlowSvgs}
					symbolID={svg}
				/>
				<span className='block-title'>{title}</span>
				<span className='block-description'>{description}</span>
			</div>
		);
	}
	render() {
		const { host } = this.props;
		const feefoStarsSvg = (
			<div>
				{'4.4/5  '}
				<EmbedSvg
					className='block-svg'
					path={this.bookingFlowSvgs}
					symbolID='feefo-stars'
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
						'feefo-logo',
						feefoStarsSvg,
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
