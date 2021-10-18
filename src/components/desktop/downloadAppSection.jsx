import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Image from '../common/lazyImage';
import LSpan from '../common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DownloadAppContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	min-width: 112em;
	max-width: 120em;
	height: ${props => (props.isMid ? '34.6rem' : '38.6rem')};
	margin: 0 auto;
	background: ${props =>
		props.isMid ? colors.GREY.FLOATING : 'colors.WHITE'};
	border-radius: ${props => (props.isMid ? '1.2rem' : 0)};
	overflow: hidden;

	.phone-wrapper {
		img {
			background: ${props =>
				props.isMid ? colors.GREY.FLOATING : colors.WHITE};
			object-fit: cover;
		}
	}

	.on-visible picture > img {
		background: none;
	}
`;

const AppDetailsSection = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	margin-top: ${props => (props.isMid ? '0' : '1.4rem')};
	padding: ${props => (props.isMid ? '6.4rem 7.8rem 8.4rem' : 0)};

	.title {
		color: ${colors.GREY_DS.G2};
		cursor: default;
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
	}

	.subtitle {
		margin-top: 1.6rem;
		color: ${colors.GREY_DS.G2};
		width: 43.2rem;
		cursor: default;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}

	.download-links {
		display: flex;
		margin-top: 4.8rem;

		a img {
			height: 4rem;
		}
	}

	.play-store {
		margin-left: 1.6rem;
	}
`;

class DownloadAppSection extends React.Component {
	getIPhoneSection = () => (
		<div className='phone-wrapper'>
			<div className='iphone-wrapper'>
				<Image
					alt='iphone'
					className='image'
					src='https://cdn-imgix-open.headout.com/assets/images/iPhoneX_mockup.png?auto=format&h=400&w=640&crop=faces&fit=min'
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
					url='https://cdn-imgix-open.headout.com/assets/images/badges/Download_on_the_App_Store_Badge_US-UK_RGB_blk_092917 1.svg'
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
					url='https://cdn-imgix-open.headout.com/assets/images/badges/google-play-badge 2.svg'
					height={64}
				/>
			</a>
		</div>
	);

	render() {
		const { isMid } = this.props;

		return (
			<DownloadAppContainer isMid={isMid}>
				<AppDetailsSection isMid={isMid}>
					<LSpan className='title'>
						{strings.DOWNLOAD_APPS.TITLE}!
					</LSpan>
					<LSpan className='subtitle'>
						{strings.DOWNLOAD_APPS.SUB_HEADING}
					</LSpan>
					{this.getDownloadLinks()}
				</AppDetailsSection>
				{this.getIPhoneSection()}
			</DownloadAppContainer>
		);
	}
}

export default DownloadAppSection;
