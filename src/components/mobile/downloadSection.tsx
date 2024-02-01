import React from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { APP_VENDOR_ICONS, IPHONE_MOCKUP_IMAGE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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

		h2 {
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
					src={APP_VENDOR_ICONS.APPSTORE}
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
					src={APP_VENDOR_ICONS.PLAYSTORE}
					height={40}
					width={136}
				/>
			</a>
		</div>
	);

	getMiddleContent = () => (
		<div>
			<div className='download-app-title'>
				<LH2>{strings.DOWNLOAD_APPS.TITLE}!</LH2>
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
					src={IPHONE_MOCKUP_IMAGE_URL}
					density={1.5}
					height={244}
					width={286}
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
