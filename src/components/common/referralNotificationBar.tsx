import React from 'react';
import Link from 'next/link';

import { CancelSvg } from 'Assets/svg/referralNotificationBar';

import { isServer } from 'Utils/envUtils';
import { read, remove } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';

import { PROFILE_PAGE_TAB, REFERRAL_LOGIN } from 'Constants/constants';

import Button from './button';
import EmbedSVG from './embedSVG';

if (!isServer()) {
	require('Less/common/referral-notification-bar.less');
	if (!PlatformUtils.isDesktop()) {
		// overrides for mobile
		require('Less/mobile/referral-notification-bar.less');
	}
}

type OwnProps = {
	mobile?: boolean;
};

type State = any;

type Props = OwnProps & typeof ReferralNotificationBar.defaultProps;
class ReferralNotificationBar extends React.Component<Props, State> {
	static defaultProps = {
		mobile: false,
	};
	private referralLogin: any;

	constructor(props: Props) {
		super(props);
		this.state = {
			transition: false,
		};
	}

	componentDidMount() {
		const { mobile } = this.props;
		this.referralCheck();
		if (mobile) {
			setTimeout(() => {
				this.setState({ transition: true });
			}, 300);
		}
	}

	onClick = () => {
		this.cancel();
	};

	referralCheck = () => {
		(this as any).referralLogin = read(REFERRAL_LOGIN, null);
		if ((this as any).referralLogin) {
			if ((this as any).referralLogin.success) {
				(this as any).showObj = {
					headerText: `${
						this.props.mobile ? 'Congrats' : 'Congratulations'
					} ${(this as any).referralLogin.name ? ', ' : ''}${
						(this as any).referralLogin.name
					}!`,
					bodyText: `Your wallet has been credited ${
						(this as any).referralLogin.credit
							? `with ${(this as any).referralLogin.localSymbol}${
									(this as any).referralLogin.credit
							  }`
							: ''
					}`,
					buttonText: 'Earn More',
					buttonLink: `/profile/${PROFILE_PAGE_TAB.CREDITS}`,
					buttonTarget: '_blank',
					svgSymbolID: 'wallet',
				};
				return;
			}
			(this as any).showObj = {
				headerText: this.props.mobile
					? null
					: 'Sorry, you have already redeemed this credit.',
				bodyText: this.props.mobile
					? 'You’ve already redeemed this credit. But you can invite & earn more.'
					: `But wait! Offer your friends ${
							(this as any).referralLogin.localSymbol
					  }${(this as any).referralLogin.offerMoney} to try us 
					and get ${(this as any).referralLogin.localSymbol}${
							(this as any).referralLogin.getMoney
					  } off any Headout experience when they do.`,
				buttonText: this.props.mobile ? 'Earn More' : 'Invite friends',
				buttonLink: `/profile${PROFILE_PAGE_TAB.CREDITS}`,
				buttonTarget: '_blank',
				svgSymbolID: 'wallet-money',
			};
		}
	};

	cancel() {
		(this as any).referralNotificationBar.className += ' hide';
		remove(REFERRAL_LOGIN);
	}

	render() {
		if (this.referralLogin) {
			return (
				<div
					id='referral-notification-bar-wrapper'
					className={this.state.transition ? 'transition' : ''}
				>
					<div
						className='referral-notification-bar-container'
						ref={div => {
							(this as any).referralNotificationBar = div;
						}}
					>
						<div className='core-column-container referral-notification-bar-inner'>
							<div className='referral-notification-bar-svg-wrapper'>
								<EmbedSVG
									path={(this as any).rcInviteSvg}
									symbolID={(this as any).showObj.svgSymbolID}
								/>
							</div>
							<div className='referral-notification-bar-content-wrapper'>
								<div className='core-section-header referral-notification-bar-header'>
									<span className='referral-notification-bar-header-text'>
										{(this as any).showObj.headerText}
									</span>
								</div>
								<div className='referral-notification-bar-body'>
									<span className='referral-notification-bar-body-text'>
										{(this as any).showObj.bodyText}
									</span>
								</div>
							</div>
							<div className='referral-notification-bar-button-wrapper'>
								<Link
									href={(this as any).showObj.buttonLink}
									target={(this as any).showObj.buttonTarget}
								>
									<a>
										<Button
											styleClassName='referral-notification-button'
											onClick={this.onClick}
											primary={false}
										>
											{(this as any).showObj.buttonText}
										</Button>
									</a>
								</Link>
							</div>
						</div>
						<div
							className='cancel-button'
							onClick={() => {
								this.cancel();
							}}
						>
							<CancelSvg />
						</div>
					</div>
				</div>
			);
		}
		return null;
	}
}

export default ReferralNotificationBar;
