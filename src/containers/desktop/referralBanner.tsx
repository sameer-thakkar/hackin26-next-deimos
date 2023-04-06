import React from 'react';
import { connect } from 'react-redux';

import Button from 'Components/common/button';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';

import { DownloadSvg } from 'Assets/svg/rcInvite';

import { getUser } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

type OwnReferralBannerElementsProps = {
	personImage?: string;
	align?: string;
	credit?: string;
	user?: any;
	isCashback?: boolean;
	imgUrl?: string;
	onSuccessLogin?: (...args: any[]) => any;
	trackClick?: (...args: any[]) => any;
	componentName?: string;
	showLoginButtons?: boolean;
	appDownloadLink?: string;
};

type ReferralBannerElementsProps = OwnReferralBannerElementsProps &
	typeof ReferralBannerElements.defaultProps;

class ReferralBannerElements extends React.Component<ReferralBannerElementsProps> {
	static defaultProps = {
		align: 'left',
		showLoginButtons: true,
	};

	bannerText(align: any) {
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
												// @ts-expect-error TS(2322): Type '{ onSuccess: ((...args: any[]) => any) | und... Remove this comment to see the full error message
												onSuccess={onSuccessLogin}
												onClick={() => {
													// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
													// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
													trackClick(
														componentName,
														barText,
													);
												}}
											>
												<Button styleClassName='download-app-button'>
													<div className='download-svg'>
														<DownloadSvg />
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

const mapStateToProps = (state: any) => ({
	user: getUser(state),
});

const ReferralBanner = connect(mapStateToProps, null)(ReferralBannerElements);

export default ReferralBanner;
