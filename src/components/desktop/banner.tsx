import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import Video from 'Components/common/video';

import { getBannerDimensions } from 'Utils/gen';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BannerTextContainer = styled.div<{ isVideo?: boolean }>`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 16.6rem;
	left: 7.8rem;
	${({ isVideo }) =>
		isVideo &&
		`
		width: 53rem;
		top: 4.2rem;
		left: 4.2rem;
	`}
	z-index: 1;
`;

const BannerHeading = styled.h1<{ isVideo?: boolean }>`
	color: ${colors.WHITE};
	${({ isVideo }) =>
		getFontDetailsByLabel(
			isVideo ? TYPE_LABELS.DISPLAY_LARGE : TYPE_LABELS.DISPLAY_REGULAR,
		)};
	max-width: 15.5em;
`;

const BannerSubHeading = styled.p`
	margin-top: 0.8rem;
	color: ${colors.WHITE};
	max-width: 30em;

	&.subheading {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}
`;

const SliderImageWrapper = styled.div``;

const Banner = ({
	banner,
	widthAsString,
	isActive,
	renderImage,
	singleBannerStyles,
	pageType,
	cityDisplayName,
	bannerIndex,
	trackClick,
	isVideo,
	videoMedia,
}: any) => {
	const { imageUrl, redirectUrl } = banner;
	const style = {
		width: widthAsString,
		display: 'block',
		...singleBannerStyles,
	};
	const height = getBannerDimensions(pageType).height;
	const width = getBannerDimensions(pageType).width;

	const sliderClassNames = classNames({
		active: isActive,
	});

	return (
		<SliderImageWrapper
			style={style}
			// @ts-expect-error TS(2769): No overload matches this call.
			as={redirectUrl ? 'a' : 'div'}
			href={redirectUrl ? getUrlWithProtocol(redirectUrl) : null}
			rel={redirectUrl ? 'noreferrer noopener' : null}
			target={redirectUrl ? '_blank' : null}
			className={`slider-image-wrapper ${sliderClassNames}`}
			onClick={trackClick}
		>
			<Conditional if={pageType === PAGE_TYPE.CITY && bannerIndex === 0}>
				<BannerTextContainer isVideo={isVideo}>
					<BannerHeading isVideo={isVideo}>
						{strings.formatString(
							isVideo
								? strings.BANNER_CITY.VIDEO_HEADING
								: strings.BANNER_CITY.HEADING,
							cityDisplayName,
						)}
					</BannerHeading>
					{!isVideo && (
						<BannerSubHeading className='subheading'>
							{strings.formatString(
								strings.BANNER_CITY.SUB_HEADING,
								cityDisplayName,
							)}
						</BannerSubHeading>
					)}
				</BannerTextContainer>
			</Conditional>
			{isVideo ? (
				<Video
					url={videoMedia.videoUrl}
					isLooped
					isMuted
					shouldAutoPlay={true}
					currentlyPlaying={isActive}
					isBanner
					width={width}
					height={500}
					fallbackImage={{
						url: videoMedia.imageUrl,
						altText: strings.formatString(
							strings.BANNER_CITY.SUB_HEADING,
							cityDisplayName,
						),
					}}
					responsive={true}
					eventTracking={false}
					useVideoPoster
				/>
			) : (
				<Image
					src={imageUrl}
					height={height}
					width={width}
					layout={'responsive'}
					priority={renderImage}
					alt={strings.formatString(
						strings.BANNER_CITY.SUB_HEADING,
						cityDisplayName,
					)}
				/>
			)}
		</SliderImageWrapper>
	);
};

export default Banner;

function getUrlWithProtocol(url?: string) {
	if (!url?.startsWith('https://')) {
		url = 'https://' + url;
	}
	return url;
}
