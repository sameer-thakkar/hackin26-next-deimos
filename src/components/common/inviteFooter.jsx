import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Button from '../core/common/button';
import EmbedSVG from '../core/common/embedSVG';

class InviteFooter extends React.PureComponent {
	static propTypes = {
		name: PropTypes.string,
		credit: PropTypes.string,
		onSuccessLogin: PropTypes.func,
		trackClick: PropTypes.func,
		componentName: PropTypes.string,
		appDownloadLink: PropTypes.string,
	};

	constructor(props) {
		super(props);
		this.rcInviteSvg = require('Static/svg/rc-invite.svg');
	}

	render() {
		const {
			name,
			credit,
			trackClick,
			componentName,
			appDownloadLink,
		} = this.props;
		const barText = 'Download App to Claim Now';
		return (
			<div className='core-column-container'>
				<div className='invite-footer-wrapper'>
					<div className='footer-text-container'>
						<div className='core-text-header footer-title'>
							<span>Hey {name}'s friend,</span>
						</div>
						<div className='footer-body'>
							<span>
								{' '}
								You are missing out on {credit} Headout credit
							</span>
						</div>
					</div>
					<div className='button-wrapper'>
						<Link
							href={appDownloadLink}
							target='_blank'
							onClick={() => {
								trackClick(componentName, barText);
							}}
						>
							<a>
								<Button styleClassName='download-app-button'>
									<div className='download-svg'>
										<EmbedSVG
											path={this.rcInviteSvg}
											symbolID='download'
										/>
									</div>
									<div className='bar-text'>{barText}</div>
								</Button>
							</a>
						</Link>
						}
					</div>
				</div>
			</div>
		);
	}
}

export default InviteFooter;
