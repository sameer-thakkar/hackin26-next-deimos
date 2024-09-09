import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { trackCityBannerClick } from 'Utils/analytics';
import { getBannerDimensions } from 'Utils/gen';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import { getCurrentPage } from 'Utils/stateUtils';

import type { BannerData } from 'ReduxTypes/banner';

import { LANDING_PAGE_BANNER_TYPES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Video = dynamic(
	() => import(/* webchunkName: 'Video' */ 'Components/common/video'),
);

const BannerTextContainer = styled.div<{ isVideo: boolean }>`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 2rem;
	left: 2rem;
	right: 2rem;
	${({ isVideo }) =>
		isVideo &&
		`
        top: 1.5rem;
        left: 1.5rem;
        right: 1.625rem;
    `}
	z-index: 2;
	white-space: initial;
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

type Props = {
	banner: BannerData;
	cityDisplayName: string;
	bannerIndex: number;
	swipeOnly?: boolean;
	isActive?: boolean;
};

const Banner = ({
	banner,
	cityDisplayName,
	bannerIndex,
	swipeOnly = false,
	isActive = false,
}: Props) => {
	const { currentPage }: { currentPage: string } = useSelector(state => ({
		currentPage: getCurrentPage(state),
	}));

	const { url, type, metadata, info } = banner;
	const { altText: bannerAltText } = metadata;
	const { videoFallbackUrl, imageRedirectUrl } = info;

	const altText =
		bannerAltText ||
		strings.formatString(strings.BANNER_CITY.SUB_HEADING, cityDisplayName);
	const { width, height } = getBannerDimensions(currentPage, true);
	const isVideo = type === LANDING_PAGE_BANNER_TYPES.VIDEO;

	const getBannerHtml = () => {
		return (
			<div>
				<div
					className={`banner-image ${swipeOnly ? ' visible' : ''}`}
					onClick={() =>
						trackCityBannerClick({ index: bannerIndex, link: url })
					}
				>
					<Conditional if={bannerIndex === 0}>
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
							url={url}
							isLooped
							isMuted
							shouldAutoPlay={true}
							currentlyPlaying={isActive}
							isBanner
							width={width}
							height={height}
							fallbackImage={{
								url: videoFallbackUrl,
								altText,
							}}
							responsive={true}
							eventTracking={false}
							aria={{
								label: altText,
							}}
							imageDensity={1.2}
							priortizeImage={bannerIndex === 0}
						/>
					) : (
						<Image
							src={url}
							alt={altText}
							width={width}
							height={height}
							priority={bannerIndex === 0}
							role='presentation'
							density={1.2}
						/>
					)}
				</div>
			</div>
		);
	};

	return imageRedirectUrl ? (
		<Link
			prefetch={false}
			href={sanitiseURLProtocol(imageRedirectUrl)}
			aria-label={`${strings.CBB_BOOK_NOW} - ${altText}`}
		>
			{getBannerHtml()}
		</Link>
	) : (
		getBannerHtml()
	);
};

export default Banner;
