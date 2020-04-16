import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory, Link } from 'react-router';
import EnvUtils from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import EmbedSVG from '../core/common/embedSVG';
import { PROFILE_PAGE_TAB, REFERRAL_LOGIN } from 'Constants/constants';
import LocalStoreUtils from 'Utils/localStoreUtils';
import Button from '../core/common/button';

if (!EnvUtils.isServer()) {
	require('Less/common/referral-notification-bar.less');
	if (!PlatformUtils.isDesktop()) {
		// overrides for mobile
		require('Less/mobile/referral-notification-bar.less');
	}
}
class ReferralNotificationBar extends React.Component {
	static propTypes = {
		mobile: PropTypes.bool,
	};

	static defaultProps = {
		mobile: false,
	};

	constructor(props) {
		super(props);
		this.state = {
			transition: false,
		};
		this.rcInviteSvg = require('Static/svg/referral-notification-bar.svg');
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
		browserHistory.push(this.showObj.buttonLink);
	};

	referralCheck = () => {
		this.referralLogin = LocalStoreUtils.read(REFERRAL_LOGIN, null);
		if (this.referralLogin) {
			if (this.referralLogin.success) {
				this.showObj = {
					headerText: `${
						this.props.mobile ? 'Congrats' : 'Congratulations'
					} ${this.referralLogin.name ? ', ' : ''}${
						this.referralLogin.name
					}!`,
					bodyText: `Your wallet has been credited ${
						this.referralLogin.credit
							? `with ${this.referralLogin.localSymbol}${this.referralLogin.credit}`
							: ''
					}`,
					buttonText: 'Earn More',
					buttonLink: `/profile/${PROFILE_PAGE_TAB.CREDITS}`,
					buttonTarget: '_blank',
					svgSymbolID: 'wallet',
				};
				return;
			}
			this.showObj = {
				headerText: this.props.mobile
					? null
					: 'Sorry, you have already redeemed this credit.',
				bodyText: this.props.mobile
					? 'You’ve already redeemed this credit. But you can invite & earn more.'
					: `But wait! Offer your friends ${this.referralLogin.localSymbol}${this.referralLogin.offerMoney} to try us 
					and get ${this.referralLogin.localSymbol}${this.referralLogin.getMoney} off any Headout experience when they do.`,
				buttonText: this.props.mobile ? 'Earn More' : 'Invite friends',
				buttonLink: `/profile${PROFILE_PAGE_TAB.CREDITS}`,
				buttonTarget: '_blank',
				svgSymbolID: 'wallet-money',
			};
		}
	};

	cancel() {
		this.referralNotificationBar.className += ' hide';
		LocalStoreUtils.remove(REFERRAL_LOGIN);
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
							this.referralNotificationBar = div;
						}}
					>
						<div className='core-column-container referral-notification-bar-inner'>
							<div className='referral-notification-bar-svg-wrapper'>
								<EmbedSVG
									path={this.rcInviteSvg}
									symbolID={this.showObj.svgSymbolID}
								/>
							</div>
							<div className='referral-notification-bar-content-wrapper'>
								<div className='core-section-header referral-notification-bar-header'>
									<span className='referral-notification-bar-header-text'>
										{this.showObj.headerText}
									</span>
								</div>
								<div className='referral-notification-bar-body'>
									<span className='referral-notification-bar-body-text'>
										{this.showObj.bodyText}
									</span>
								</div>
							</div>
							<div className='referral-notification-bar-button-wrapper'>
								<Link
									to={this.showObj.buttonLink}
									target={this.showObj.buttonTarget}
								>
									<Button
										styleClassName='referral-notification-button'
										onClick={this.onClick}
										primary={false}
									>
										{this.showObj.buttonText}
									</Button>
								</Link>
							</div>
						</div>
						<div
							className='cancel-button'
							onClick={() => {
								this.cancel();
							}}
						>
							<EmbedSVG
								path={this.rcInviteSvg}
								symbolID='cancel'
							/>
						</div>
					</div>
				</div>
			);
		}
		return null;
	}
}

export default ReferralNotificationBar;
