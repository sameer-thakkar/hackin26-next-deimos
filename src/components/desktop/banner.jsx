/* Node Dependencies */
import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Components/Containers */
import Image from 'Components/common/image';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { getBannerDimensions } from 'Utils/gen';
import { trackEvent } from 'Utils/analytics';

import useOnScreen from 'Hooks/useOnScreen';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BannerTextContainer = styled.div`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 16.6rem;
	left: 7.8rem;
	z-index: 1;
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)};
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
}) => {
	const { imageUrl, redirectUrl } = banner;
	const style = {
		width: widthAsString,
		display: 'block',
		...singleBannerStyles,
	};
	const height = getBannerDimensions(pageType).height;
	const width = getBannerDimensions(pageType).width;
	const ref = useRef();
	const isOnScreen = useOnScreen({ ref, options: { threshold: 0.25 } });
	const [viewingTracked, setViewingTracked] = useState(false);

	const isMembershipBanner = redirectUrl?.includes('membership');

	useEffect(() => {
		if (isMembershipBanner && !viewingTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.MEMBERSHIP.BANNER.VIEWED,
				[ANALYTICS_PROPERTIES.BANNER_TYPE]:
					'City Carousel ProductBanner',
			});
			setViewingTracked(true);
		}
	}, [viewingTracked, isOnScreen]);

	const trackMembershipClick = () => {
		if (isMembershipBanner)
			trackEvent({
				eventName: ANALYTICS_EVENTS.MEMBERSHIP.BANNER.CLICKED,
				[ANALYTICS_PROPERTIES.BANNER_TYPE]:
					'City Carousel ProductBanner',
			});
		trackClick?.();
	};

	return (
		<SliderImageWrapper
			style={style}
			as={redirectUrl ? 'a' : 'div'}
			href={redirectUrl ? redirectUrl : null}
			rel={redirectUrl ? 'noreferrer noopener' : null}
			target={redirectUrl ? '_blank' : null}
			className={`slider-image-wrapper ${isActive ? 'active' : ''}`}
			onClick={trackMembershipClick}
			ref={isMembershipBanner ? ref : null}
		>
			<Conditional if={pageType === PAGE_TYPE.CITY && bannerIndex === 0}>
				<BannerTextContainer>
					<BannerHeading>
						{strings.formatString(
							strings.BANNER_CITY.HEADING,
							cityDisplayName,
						)}
					</BannerHeading>
					<BannerSubHeading className='subheading'>
						{strings.formatString(
							strings.BANNER_CITY.SUB_HEADING,
							cityDisplayName,
						)}
					</BannerSubHeading>
				</BannerTextContainer>
			</Conditional>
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
		</SliderImageWrapper>
	);
};

export default Banner;
