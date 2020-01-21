/* eslint-disable max-len */

import React from 'react';
import EmbedSVG from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';

class ProductBottomTrustInfo extends React.Component {
	constructor(props) {
		super(props);
		this.svg = require('../../../static/svg/trust.svg');
	}

	shouldComponentUpdate() {
		return false;
	}

	getRenderOutput() {
		return (
			<div className='bottom-info-wrapper'>
				<div className='bottom-info-container'>
					<EmbedSVG path={this.svg} symbolID='secure' />
					<div>
						<LSpan className='bottom-info-title'>
							{strings.PBTI_TITLE_1}
						</LSpan>
					</div>
					<div>
						<LSpan className='bottom-info-text'>
							{strings.PBTI_DESC_1}
						</LSpan>
					</div>
				</div>
				<div className='bottom-info-container'>
					<EmbedSVG path={this.svg} symbolID='pay' />
					<div>
						<LSpan className='bottom-info-title'>
							{strings.PBTI_TITLE_2}
						</LSpan>
					</div>
					<div>
						<LSpan className='bottom-info-text'>
							{strings.PBTI_DESC_2}
						</LSpan>
					</div>
				</div>
				<div className='bottom-info-container'>
					<EmbedSVG path={this.svg} symbolID='help' />
					<div>
						<LSpan className='bottom-info-title'>
							{strings.PBTI_TITLE_3}
						</LSpan>
					</div>
					<div>
						<LSpan className='bottom-info-text'>
							{strings.PBTI_DESC_3}
						</LSpan>
					</div>
				</div>
				<div className='bottom-info-container'>
					<EmbedSVG path={this.svg} symbolID='go' />
					<div>
						<LSpan className='bottom-info-title'>
							{strings.PBTI_TITLE_4}
						</LSpan>
					</div>
					<div>
						<LSpan className='bottom-info-text'>
							{strings.PBTI_DESC_4}
						</LSpan>
					</div>
				</div>
			</div>
		);
	}

	render() {
		return this.getRenderOutput();
	}
}

export default ProductBottomTrustInfo;
