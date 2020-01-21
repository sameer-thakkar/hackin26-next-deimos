import React from 'react';
import EmbedSvg from '../core/common/embedSVG';
import ImageUtils from 'Utils/imageUtils';

class HeadoutDescription extends React.PureComponent {
	getDescriptionList() {
		return (
			<ul className='desc'>
				<li className='desc-list'>
					{this.embeddedSvg}
					<span className='list-text'>
						A <span className='special'>trusted</span> platform used
						by <span className='special'>100K+</span> people, each
						month
					</span>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<span className='list-text'>
						The best way to have{' '}
						<span className='special'>fun</span> while paying less
					</span>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<span className='list-text'>
						Where plans come to life, even at the{' '}
						<span className='special'>last minute</span>
					</span>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<span className='list-text'>
						How people <span className='special'>discover</span> &
						connect to <span className='special'>10K+</span>{' '}
						experiences
					</span>
				</li>
			</ul>
		);
	}

	rcInviteSvg = require('../../../static/svg/rc-invite.svg');

	embeddedSvg = (
		<EmbedSvg
			path={this.rcInviteSvg}
			symbolID='checkbox'
			className='checkbox'
		/>
	);

	phoneUrl1 = ImageUtils.getImgixImageUrl(
		'https://cdn-s3-open.headout.com/referral/mobile4.png',
	);

	phoneUrl2 = ImageUtils.getImgixImageUrl(
		'https://cdn-s3-open.headout.com/referral/mobile5.png',
	);

	render() {
		return (
			<div className='description-wrapper'>
				<div className='core-column-container'>
					<div className='text-wrapper'>
						<div className='core-text-header margin-adjust'>
							<span className='description-header'>
								Headout is
							</span>
						</div>
						{this.getDescriptionList()}
						<div className='illustration-div'>
							<EmbedSvg
								path={this.rcInviteSvg}
								symbolID='illustration'
								className='illustration'
							/>
						</div>
					</div>
				</div>
				<div className='mobile-screens-wrapper'>
					<div className='mobile-left'>
						<img
							src={this.phoneUrl1}
							alt='Mobile One'
							className='mobile-img'
						/>
					</div>
					<div className='mobile-right'>
						<img
							src={this.phoneUrl2}
							alt='Mobile Two'
							className='mobile-img'
						/>
					</div>
				</div>
			</div>
		);
	}
}

export default HeadoutDescription;
