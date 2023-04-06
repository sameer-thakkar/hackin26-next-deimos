import React from 'react';

import { GoSvg, HelpSvg, PaySvg, SecureSvg } from 'Assets/svg/trust';

import { strings } from 'Constants/strings';

import LSpan from './localizedTags/localizedSpan';

class ProductBottomTrustInfo extends React.Component {
	constructor(props: any) {
		super(props);
	}

	shouldComponentUpdate() {
		return false;
	}

	getRenderOutput() {
		return (
			<div className='bottom-info-wrapper'>
				<div className='bottom-info-container'>
					<SecureSvg />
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
					<PaySvg />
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
					<HelpSvg />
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
					<GoSvg />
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
