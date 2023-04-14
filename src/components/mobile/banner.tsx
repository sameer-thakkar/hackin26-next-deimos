import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import Image from 'Components/common/image';
import Video from 'Components/common/video';

import { getBannerDimensions } from 'Utils/gen';
import { sanitiseURLProtocol } from 'Utils/imageUtils';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BannerTextContainer = styled.div<{ isVideo: boolean }>`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 3.2rem;
	left: 3.2em;
	right: 3.2rem;
	${({ isVideo }) =>
		isVideo &&
		`
		top: 2.4rem;
		left: 2.4em;
		right: 2.6rem;
	`}
	z-index: 1;
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

const Banner = ({
	banner,
	swipeOnly,
	style,
	pageType,
	isMobile,
	cityDisplayName,
	bannerIndex,
	trackClick,
	isVideo,
	videoMedia,
	isActive,
}: any) => {
	const { imageUrl, imageHtml, alt, redirectUrl } = banner;

	const getBannerHtml = () => {
		const height = getBannerDimensions(pageType, isMobile).height;
		const width = getBannerDimensions(pageType, isMobile).width;
		const heightOverrideClass =
			pageType === PAGE_TYPE.EXPERIENCE ? 'product-banner' : '';

		return (
			<div>
				<div
					className={`banner-image ${heightOverrideClass}${
						swipeOnly ? ' visible' : ''
					}`}
					style={style}
					onClick={trackClick}
				>
					<Conditional
						if={pageType === PAGE_TYPE.CITY && bannerIndex === 0}
					>
						<BannerTextContainer isVideo={isVideo}>
							<BannerHeading>
								{strings.formatString(
									isVideo
										? strings.BANNER_CITY.VIDEO_HEADING
										: strings.BANNER_CITY.HEADING,
									cityDisplayName,
								)}
							</BannerHeading>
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
							height={height}
							fallbackImage={{
								url: videoMedia.imageUrl,
								altText:
									alt ||
									strings.formatString(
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
							alt={alt || imageUrl}
							width={width}
							height={height}
							priority={bannerIndex === 0}
							role='presentation'
						/>
					)}
					<Conditional if={imageHtml}>
						<DangerousHTML
							className='banner-content'
							html={imageHtml}
						/>
					</Conditional>
				</div>
			</div>
		);
	};

	return redirectUrl ? (
		<Link prefetch={false} href={sanitiseURLProtocol(redirectUrl)}>
			<a>{getBannerHtml()}</a>
		</Link>
	) : (
		getBannerHtml()
	);
};

export default Banner;
