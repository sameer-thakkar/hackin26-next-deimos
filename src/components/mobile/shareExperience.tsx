import React from 'react';

import {
	CopyIconSvg,
	CrossIconSvg,
	EmailIconSvg,
	FbIconSvg,
	TwitterIconSvg,
} from 'Assets/svg/shareItems';

import { copyTextToClipboard } from 'Utils/clipboardUtils';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
	onClose?: (...args: any[]) => any;
	shareUrl?: string;
};

type State = any;

class ShareExperience extends React.Component<Props, State> {
	constructor(props: any, context: any) {
		super(props, context);
		this.state = {
			isIE: false,
		};
	}
	render() {
		return (
			<div className='share-experience-wrapper'>
				<div className='title-section'>
					<LSpan>{strings.CNFCM_SHARE_EXPERIENCE}</LSpan>
					<CrossIconSvg
						onClick={this.props.onClose}
						className='dots-one'
					/>
				</div>
				<div className='content-section'>
					<div className='items'>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`https://www.facebook.com/sharer/sharer.php?u=${this.props.shareUrl}`}
						>
							<FbIconSvg />
							<LSpan>{strings.CNFCM_SHARE.FB}</LSpan>
						</a>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`http://twitter.com/share?url=${this.props.shareUrl}`}
						>
							<TwitterIconSvg />
							<LSpan>{strings.CNFCM_SHARE.TWITTER}</LSpan>
						</a>
						<a
							className='one-item'
							onClick={() =>
								// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
								copyTextToClipboard(this.props.shareUrl)
							}
						>
							<CopyIconSvg />
							<LSpan>{strings.CMN_COPY_LINK}</LSpan>
						</a>
						<a
							className='one-item'
							rel='noreferrer noopener'
							target='_blank'
							href={`mailto:?subject=I just booked a tour on Headout.&body=Tour link ${this.props.shareUrl}`}
						>
							<EmailIconSvg />
							<LSpan>{strings.CNFCM_SHARE.EMAIL}</LSpan>
						</a>
					</div>
				</div>
			</div>
		);
	}
}

export default ShareExperience;
