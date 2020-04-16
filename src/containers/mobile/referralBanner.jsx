import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import Button from 'Components/core/common/button';
import EmbedSVG from 'Components/core/common/embedSVG';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';
import StateUtils from 'Utils/stateUtils';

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
								<span className='banner-text'>
									{isCashback
										? `Hey, your ${credit} is waiting for you`
										: 'Sorry, our referral program is currently offline. We will be back soon.'}
								</span>
							</div>
						) : (
							<div className='banner-text-container'>
								<Conditional if={isCashback}>
									<span className='banner-text core-text-header'>
										Get {credit} Headout credit
									</span>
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
								<span className='primary-text'>
									{isCashback
										? 'You can use your credit to discover and book amazing tours, activities and experiences.'
										: 'However, you can still discover and book amazing tours, activities and experiences.'}
								</span>
							</div>
							{isCashback ? this.showButton() : null}
							<div className='column-info-wrapper'>
								<div className='column-info-container'>
									<div className='column-info-h'>
										5 Million +
									</div>
									<div className='column-info-c'>
										have joined us
									</div>
								</div>
								<div className='column-info-container'>
									<div className='column-info-h'>
										10+ Thousand
									</div>
									<div className='column-info-c'>
										experiences to explore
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
	user: StateUtils.getUser(state),
});

const ReferralBanner = connect(mapStateToProps, null)(ReferralBannerElements);

export default ReferralBanner;
