import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Button from 'Components/common/button';
import EmbedSVG from 'Components/common/embedSVG';
import Conditional from 'Components/common/conditional';
import LoginWrapper from 'Components/common/loginWrapper';
import { getUser } from 'Utils/stateUtils';
import Svg from 'Static/svg/rc-invite.svg';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';

class ReferralBannerElements extends React.Component {
	static propTypes = {
		personImage: PropTypes.string,
		align: PropTypes.string,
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
		showLoginButtons: true,
	};

	bannerText(align) {
		const { credit, isCashback } = this.props;
		if (align === 'center') {
			return (
				<div className='banner-text-container'>
					<div className='banner-text-body-center'>
						<div className='core-text-header'>
							<LSpan className='banner-text-h'>
								{isCashback
									? strings.formatString(
											strings.REFERRAL_PAGE.BANNER
												.BANNER_CENTER.TITLE.DEFAULT,
											credit,
									  )
									: strings.REFERRAL_PAGE.BANNER.BANNER_CENTER
											.TITLE.OFFLINE}
							</LSpan>
						</div>
						<div className='banner-text-body'>
							<LSpan className='banner-text-s'>
								{isCashback
									? strings.REFERRAL_PAGE.BANNER.BANNER_CENTER
											.SUB_TEXT.DEFAULT
									: strings.REFERRAL_PAGE.BANNER.BANNER_CENTER
											.SUB_TEXT.OFFLINE}
							</LSpan>
						</div>
					</div>
				</div>
			);
		}
		return (
			<div className='banner-text-container'>
				<div className='banner-text-body-left'>
					<LSpan className='banner-text-s'>
						{strings.REFERRAL_PAGE.BANNER.BANNER_LEFT.SUB_TEXT_1}
					</LSpan>
				</div>
				{isCashback ? (
					<div className='banner-text-body-left'>
						<LSpan className='core-text-header banner-text-m'>
							{strings.formatString(
								strings.REFERRAL_PAGE.BANNER.BANNER_LEFT.TITLE,
								credit,
							)}
						</LSpan>
					</div>
				) : null}
				<div className='banner-text-body-left'>
					<LSpan className='banner-text-s'>
						{strings.REFERRAL_PAGE.BANNER.BANNER_LEFT.SUB_TEXT_2}
					</LSpan>
				</div>
			</div>
		);
	}

	render() {
		const {
			personImage,
			appDownloadLink,
			credit,
			align,
			imgUrl,
			showLoginButtons,
			componentName,
			isCashback,
			onSuccessLogin,
			trackClick,
			user,
		} = this.props;
		const wrapperStyle = {
			backgroundImage: `url(${imgUrl})`,
		};
		const barText = showLoginButtons
			? `Continue to Claim ${credit} Now`
			: 'Download App to Claim Now';
		return (
			<div className={`banner-container-full ${componentName}`}>
				<div
					className={`banner-wrapper ${
						align === 'center' ? 'banner-center' : ''
					}`}
					style={wrapperStyle}
				>
					<div
						className={`overlay ${
							align === 'center' ? 'overlay-center' : ''
						}`}
					/>
					<div
						className={`banner-container core-column-container ${
							align === 'center' ? 'banner-center' : ''
						}`}
					>
						<div className='banner-content'>
							<Conditional if={isCashback}>
								<div className='circular-profile-image-div'>
									<img
										src={personImage}
										alt='person'
										className='circular-profile-image'
									/>
								</div>
							</Conditional>
							<div className='text-wrapper'>
								{this.bannerText(align)}
								{isCashback ? (
									<div className='button-wrapper'>
										{showLoginButtons ? (
											<LoginWrapper
												onSuccess={onSuccessLogin}
												onClick={() => {
													trackClick(
														componentName,
														barText,
													);
												}}
												user={user}
											/>
										) : (
											<a
												href={appDownloadLink}
												rel='noreferrer noopener'
												target='_blank'
												onClick={() => {
													trackClick(
														componentName,
														barText,
													);
												}}
											>
												<Button styleClassName='download-app-button'>
													<div className='download-svg'>
														<EmbedSVG
															path={Svg}
															symbolID='download'
														/>
													</div>
													<div className='bar-text'>
														{barText}
													</div>
												</Button>
											</a>
										)}
									</div>
								) : null}
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => ({
	user: getUser(state),
});

const ReferralBanner = connect(mapStateToProps, null)(ReferralBannerElements);

export default ReferralBanner;
