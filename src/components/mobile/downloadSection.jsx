import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Image from '../common/lazyImage';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const DownloadSectionContainer = styled.div`
	color: ${colors.GREY_DS.G2};
	margin: 0 2.4rem 4.8rem;
	background-color: ${colors.GREY.FLOATING};
	border-radius: 1.2rem;
	padding: 3.2rem 1.6rem 0;
	min-height: 43.6rem;
	overflow: hidden;

	.download-app-title {
		margin-bottom: 0.8rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}
	}

	.download-app-subtitle {
		margin-bottom: 2.4rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}

	.download-links {
		display: flex;

		img {
			height: 4rem;
		}

		.playstore-link {
			margin-left: 1.6rem;
		}
	}

	.download-section-iphone-wrapper {
		height: 22rem;
		margin-top: 2rem;
	}

	.on-visible picture > img {
		background: none;
	}
`;

class DownloadSection extends React.Component {
	getDownloadLinks = () => (
		<div className='download-links'>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://itunes.apple.com/us/app/tourlandish/id899327000?ls=1&mt=8'
			>
				<Image
					alt='Download iPhone app'
					url='https://cdn-imgix-open.headout.com/assets/images/badges/Download_on_the_App_Store_Badge_US-UK_RGB_blk_092917 1.svg'
					height={40}
					width={120}
				/>
			</a>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=en'
				className='playstore-link'
			>
				<Image
					alt='Download Android app'
					url='https://cdn-imgix-open.headout.com/assets/images/badges/google-play-badge 2.svg'
					height={40}
					width={120}
				/>
			</a>
		</div>
	);

	getMiddleContent = () => (
		<div>
			<div className='download-app-title'>
				<LSpan>{strings.DOWNLOAD_APPS.TITLE}!</LSpan>
			</div>
			<div className='download-app-subtitle'>
				<LSpan>{strings.DOWNLOAD_APPS.SUB_HEADING}</LSpan>
			</div>
			{this.getDownloadLinks()}
			{this.getIPhoneSection()}
		</div>
	);

	getIPhoneSection = () => {
		return (
			<div className='download-section-iphone-wrapper'>
				<Image
					alt='iphone'
					className='image'
					url='https://cdn-imgix-open.headout.com/assets/images/iPhoneX_mockup.png?auto=format&h=388&w=446&crop=faces&fit=min'
					heightRatio={1}
					widthRatio={1.3}
					layout='responsive'
				/>
			</div>
		);
	};

	render() {
		return (
			<DownloadSectionContainer>
				{this.getMiddleContent()}
			</DownloadSectionContainer>
		);
	}
}

export default DownloadSection;
