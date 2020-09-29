import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import Button from 'Components/common/button';
import EmbedSVG from 'Components/common/embedSVG';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/common/conditional';
import { getUser } from 'Utils/stateUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';

class ReferralBannerElements extends React.Component {
	static propTypes = {
		personImage: PropTypes.string,
		type: PropTypes.string,
		credit: PropTypes.string,
		user: PropTypes.object,
		isCashback: PropTypes.bool,
		imgUrl: PropTypes.string,
		onSuccessLogin: PropTypes.func,
		trackClick: PropTypes.func,
		componentName: PropTypes.string,
		showLoginButtons: PropTypes.bool,
		appDownloadLink: PropTypes.string,
	};

	static defaultProps = {
		align: 'left',
		showFacebookButton: true,
	};

	constructor(props) {
		super(props);
		this.rcInviteSvg = require('Static/svg/rc-invite.svg');
	}

	showButton() {
		const {
			showLoginButtons,
			credit,
			trackClick,
			onSuccessLogin,
			componentName,
			appDownloadLink,
			user,
		} = this.props;
		const barText = showLoginButtons
			? `Continue to Claim ${credit} Now`
			: 'Download App to Claim Now';
		if (showLoginButtons) {
			return (
				<LoginWrapper
					onSuccess={onSuccessLogin}
					onClick={() => {
						trackClick(componentName, barText);
					}}
					user={user}
				/>
			);
		}
		return (
			<Link
				href={appDownloadLink}
				target='_blank'
				onClick={() => {
					trackClick(componentName, barText);
				}}
				className='button-link'
			>
				<a className='button-link'>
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
		);
	}

	render() {
		const {
			personImage,
			credit,
			imgUrl,
			type,
			componentName,
			isCashback,
		} = this.props;
		const typePrimary = type === 'primary';
		const wrapperStyle = {
			backgroundImage: `url(${imgUrl})`,
		};
		return (
			<div className={`referral-banner ${componentName}`}>
				<div
					className={`referral-banner-wrapper ${
						typePrimary ? 'banner-primary' : ''
					}`}
					style={wrapperStyle}
				>
					<div
						className={`overlay ${
							typePrimary ? 'overlay-primary' : ''
						}`}
					/>
					<div className='banner-container'>
						{typePrimary ? (
							<div className='banner-text-container core-text-header'>
								<LSpan className='banner-text'>
									{isCashback
										? strings.formatString(
												strings.REFERRAL_PAGE.BANNER
													.BANNER_CENTER.TITLE
													.DEFAULT,
												credit,
										  )
										: strings.REFERRAL_PAGE.BANNER
												.BANNER_CENTER.TITLE.OFFLINE}
								</LSpan>
							</div>
						) : (
							<div className='banner-text-container'>
								<Conditional if={isCashback}>
									<LSpan className='banner-text core-text-header'>
										{strings.formatString(
											strings.REFERRAL_PAGE.BANNER
												.BANNER_LEFT.TITLE,
											credit,
										)}
									</LSpan>
								</Conditional>
								{isCashback ? this.showButton() : null}
							</div>
						)}
					</div>
				</div>
				{typePrimary ? (
					<div className='primary-banner'>
						<Conditional if={isCashback}>
							<div className='circular-profile-image-position'>
								<div className='circular-profile-image-div'>
									<img
										src={personImage}
										alt='person'
										className='circular-profile-image'
									/>
								</div>
							</div>
						</Conditional>
						<div className='primary-banner-container'>
							<div className='primary-text-container'>
								<LSpan className='primary-text'>
									{isCashback
										? strings.REFERRAL_PAGE.BANNER
												.BANNER_CENTER.SUB_TEXT.DEFAULT
										: strings.REFERRAL_PAGE.BANNER
												.BANNER_CENTER.SUB_TEXT.OFFLINE}
								</LSpan>
							</div>
							{isCashback ? this.showButton() : null}
							<div className='column-info-wrapper'>
								<div className='column-info-container'>
									<div className='column-info-h'>
										<LSpan>
											{
												strings.REFERRAL_PAGE.BANNER
													.CUSTOMERS.START
											}
										</LSpan>
									</div>
									<div className='column-info-c'>
										<LSpan>
											{
												strings.REFERRAL_PAGE.BANNER
													.CUSTOMERS.END
											}
										</LSpan>
									</div>
								</div>
								<div className='column-info-container'>
									<div className='column-info-h'>
										<LSpan>
											{
												strings.REFERRAL_PAGE.BANNER
													.EXPERIENCES.START
											}
										</LSpan>
									</div>
									<div className='column-info-c'>
										<LSpan>
											{
												strings.REFERRAL_PAGE.BANNER
													.EXPERIENCES.END
											}
										</LSpan>
									</div>
								</div>
							</div>
						</div>
						<hr className='core-section-divider' />
					</div>
				) : null}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	user: getUser(state),
});

const ReferralBanner = connect(mapStateToProps, null)(ReferralBannerElements);

export default ReferralBanner;
