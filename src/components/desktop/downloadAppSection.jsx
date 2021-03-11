import React from 'react';
import styled from 'styled-components';
import Image from '../common/lazyImage';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import { getImgixUrl } from 'Utils/imageUtils';

const DownloadAppContainer = styled.div`
	display: flex;
	min-width: 100em;
	max-width: 120em;
	margin: 0 auto;
	justify-content: center;
	align-items: center;
	height: 25.5em;
	.phone-wrapper {
		margin-right: 6em;
		img {
			background: ${colors.WHITE};
			height: 25.5em;
			object-fit: cover;
		}
	}
`;

const AppDetailsSection = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	.title {
		font-size: 2.4em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.GREY['44']};
		line-height: 1em;
		cursor: default;
	}
	.subtitle {
		padding-top: 0.375em;
		font-size: 1.6em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		line-height: 1.625em;
		padding-bottom: 2.125em;
		width: 24em;
		cursor: default;
	}
	.download-links {
		display: flex;
		a {
			width: 11.8792em;
			height: 3.825em;
			img {
				width: 100%;
				height: 100%;
			}
		}
	}
	.play-store {
		margin-left: 1.6em;
	}
`;

class DownloadAppSection extends React.Component {
	getIPhoneSection = () => (
		<div className='phone-wrapper'>
			<div className='iphone-wrapper'>
				<Image
					alt='iphone'
					className='image'
					src={getImgixUrl({
						url:
							'https://cdn-imgix.headout.com/assets/images/app/app.png',
						width: 250,
						height: 357,
					})}
				/>
			</div>
		</div>
	);
	getDownloadLinks = () => (
		<div className='download-links'>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://itunes.apple.com/us/app/tourlandish/id899327000?ls=1&mt=8'
			>
				<Image
					alt='Download iPhone app'
					url='https://cdn-imgix.headout.com/assets/images/badges/apple-store-badge.svg'
					height={64}
				/>
			</a>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=en'
				className='play-store'
			>
				<Image
					alt='Download Android app'
					url='https://cdn-imgix.headout.com/assets/images/badges/google-play-store-badge.svg'
					height={64}
				/>
			</a>
		</div>
	);

	render() {
		return (
			<DownloadAppContainer>
				{this.getIPhoneSection()}
				<AppDetailsSection>
					<LSpan className='title'>
						{strings.DOWNLOAD_APPS.TITLE}
					</LSpan>
					<LSpan className='subtitle'>
						{strings.DOWNLOAD_APPS.SUB_HEADING}
					</LSpan>
					{this.getDownloadLinks()}
				</AppDetailsSection>
			</DownloadAppContainer>
		);
	}
}

export default DownloadAppSection;
