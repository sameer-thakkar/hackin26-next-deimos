import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Image from 'Components/common/image';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { APP_VENDOR_ICONS, IPHONE_MOCKUP_IMAGE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DownloadAppContainer = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	min-width: 112em;
	max-width: 120em;
	height: ${props => ((props as any).isMid ? '34.6rem' : '38.6rem')};
	margin: 0 auto;
	background: ${props =>
		(props as any).isMid ? colors.GREY.FLOATING : 'colors.WHITE'};
	border-radius: ${props => ((props as any).isMid ? '1.2rem' : 0)};
	overflow: hidden;

	.phone-wrapper {
		img {
			background: ${props =>
				(props as any).isMid ? colors.GREY.FLOATING : colors.WHITE};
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
	margin-top: ${props => ((props as any).isMid ? '0' : '1.4rem')};
	padding: ${props => ((props as any).isMid ? '6.4rem 7.8rem 8.4rem' : 0)};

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
					src={IPHONE_MOCKUP_IMAGE_URL}
					height={400}
					width={640}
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
					src={APP_VENDOR_ICONS.APPSTORE}
					height={64}
					width={120}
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
					src={APP_VENDOR_ICONS.PLAYSTORE}
					width={136}
					height={64}
				/>
			</a>
		</div>
	);

	render() {
		// @ts-expect-error TS(2339): Property 'isMid' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { isMid } = this.props;

		return (
			// @ts-expect-error TS(2769): No overload matches this call.
			<DownloadAppContainer isMid={isMid}>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
