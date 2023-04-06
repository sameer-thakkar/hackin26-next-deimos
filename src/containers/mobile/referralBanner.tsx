import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';

import Button from 'Components/common/button';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';

import { DownloadSvg } from 'Assets/svg/rcInvite';

import { getUser } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

type OwnReferralBannerElementsProps = {
	personImage?: string;
	type?: string;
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
		showFacebookButton: true,
	};

	constructor(props: ReferralBannerElementsProps) {
		super(props);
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
					// @ts-expect-error TS(2322): Type '{ onSuccess: ((...args: any[]) => any) | und... Remove this comment to see the full error message
					onSuccess={onSuccessLogin}
					onClick={() => {
						// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
						trackClick(componentName, barText);
					}}
					user={user}
				/>
			);
		}
		return (
			<Link
				// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
				href={appDownloadLink}
				target='_blank'
				onClick={() => {
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					trackClick(componentName, barText);
				}}
				className='button-link'
			>
				<a className='button-link'>
					<Button styleClassName='download-app-button'>
						<div className='download-svg'>
							<DownloadSvg />
						</div>
						<div className='bar-text'>{barText}</div>
					</Button>
				</a>
			</Link>
		);
	}

	render() {
		const { personImage, credit, imgUrl, type, componentName, isCashback } =
			this.props;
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

const mapStateToProps = (state: any) => ({
	user: getUser(state),
});

const ReferralBanner = connect(mapStateToProps, null)(ReferralBannerElements);

export default ReferralBanner;
