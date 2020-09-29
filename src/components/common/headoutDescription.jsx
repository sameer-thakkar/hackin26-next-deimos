import React from 'react';
import EmbedSvg from './embedSVG';
import { getImgixImageUrl } from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';

class HeadoutDescription extends React.PureComponent {
	getDescriptionList() {
		return (
			<ul className='desc'>
				<li className='desc-list'>
					{this.embeddedSvg}
					<LSpan className='list-text'>
						{strings.formatString(
							strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION.PITCH_1
								.TEXT,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_1.SPECIAL_TEXT_0
								}
							</LSpan>,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_1.SPECIAL_TEXT_1
								}
							</LSpan>,
						)}
					</LSpan>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<LSpan className='list-text'>
						{strings.formatString(
							strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION.PITCH_2
								.TEXT,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_2.SPECIAL_TEXT_0
								}
							</LSpan>,
						)}
					</LSpan>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<LSpan className='list-text'>
						{strings.formatString(
							strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION.PITCH_3
								.TEXT,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_3.SPECIAL_TEXT_0
								}
							</LSpan>,
						)}
					</LSpan>
				</li>
				<li className='desc-list'>
					{this.embeddedSvg}
					<LSpan className='list-text'>
						{strings.formatString(
							strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION.PITCH_4
								.TEXT,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_4.SPECIAL_TEXT_0
								}
							</LSpan>,
							<LSpan className='special'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.PITCH_4.SPECIAL_TEXT_1
								}
							</LSpan>,
						)}
					</LSpan>
				</li>
			</ul>
		);
	}

	rcInviteSvg = require('Static/svg/rc-invite.svg');

	embeddedSvg = (
		<EmbedSvg
			path={this.rcInviteSvg}
			symbolID='checkbox'
			className='checkbox'
		/>
	);

	phoneUrl1 = getImgixImageUrl(
		'https://cdn-s3-open.headout.com/referral/mobile4.png',
	);

	phoneUrl2 = getImgixImageUrl(
		'https://cdn-s3-open.headout.com/referral/mobile5.png',
	);

	render() {
		return (
			<div className='description-wrapper'>
				<div className='core-column-container'>
					<div className='text-wrapper'>
						<div className='core-text-header margin-adjust'>
							<LSpan className='description-header'>
								{
									strings.REFERRAL_PAGE.HEADOUT_DESCRIPTION
										.TITLE
								}
							</LSpan>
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
