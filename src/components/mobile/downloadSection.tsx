import React from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DownloadSectionContainer = styled.div`
	color: ${colors.GREY_DS.G2};
	margin: 0 1.5rem 3rem;
	background-color: ${colors.GREY.FLOATING};
	border-radius: 0.75rem;
	padding: 2rem 1rem 0;
	min-height: 27.25rem;
	overflow: hidden;

	.download-app-title {
		margin-bottom: 0.5rem;

		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}
	}

	.download-app-subtitle {
		margin-bottom: 1.5rem;

		span {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}

	.download-links {
		display: flex;

		img {
			height: 2.5rem;
		}

		.playstore-link {
			margin-left: 1rem;
		}
	}

	.download-section-iphone-wrapper {
		margin-top: 1.25rem;
	}

	.on-visible picture > img {
		background: none;
	}
`;

export const DownloadSection = () => {
	const languageCode = useSelector(state =>
		getCurrentLanguageCode(state),
	)?.toLowerCase();

	const {
		PLAY_STORE_IMAGE_URL,
		APP_STORE_IMAGE_URL,
		PLAY_STORE_LINK,
		APP_STORE_LINK,
		IPHONE_MOCKUP_IMAGE_URL,
	} = getDownloadAppAssets(languageCode);

	return (
		<DownloadSectionContainer className='download-section-container'>
			<div>
				<div className='download-app-title'>
					<LH2>{strings.DOWNLOAD_APPS.TITLE}</LH2>
				</div>
				<div className='download-app-subtitle'>
					<LSpan>{strings.DOWNLOAD_APPS.SUB_HEADING}</LSpan>
				</div>
				<div className='download-links'>
					<a
						rel='noopener noreferrer'
						target='_blank'
						href={APP_STORE_LINK}
					>
						<Image
							alt='Download iPhone app'
							src={APP_STORE_IMAGE_URL}
							height={40}
							width={120}
							density={2.1}
						/>
					</a>
					<a
						rel='noopener noreferrer'
						target='_blank'
						href={PLAY_STORE_LINK}
						className='playstore-link'
					>
						<Image
							alt='Download Android app'
							src={PLAY_STORE_IMAGE_URL}
							height={40}
							width={136}
							density={2.1}
						/>
					</a>
				</div>
				<div className='download-section-iphone-wrapper'>
					<Image
						alt='iphone'
						className='image'
						src={IPHONE_MOCKUP_IMAGE_URL}
						height={244}
						width={286}
						layout='responsive'
						density={2.1}
					/>
				</div>
			</div>
		</DownloadSectionContainer>
	);
};
