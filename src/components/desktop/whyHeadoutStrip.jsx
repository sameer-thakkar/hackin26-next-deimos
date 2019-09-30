/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
/* Comps */
import EmbedSvg from '../core/common/embedSVG';
/* Const */
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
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
				<LSpan className='block-title'>{title}</LSpan>
				<LSpan className='block-description'>{description}</LSpan>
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
						'feefo-logo',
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
