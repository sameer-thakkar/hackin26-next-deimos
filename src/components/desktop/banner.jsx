/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Components/Containers */
import Image from 'Components/common/image';

/* Utilities */
import { getBannerDimensions } from 'Utils/gen';
import Conditional from 'Components/common/conditional';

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

class Banner extends React.PureComponent {
	static propTypes = {
		banner: PropTypes.object,
		widthAsString: PropTypes.string,
		isActive: PropTypes.bool,
		renderImage: PropTypes.bool,
	};

	render() {
		const {
			banner,
			widthAsString,
			isActive,
			renderImage,
			singleBannerStyles,
			pageType,
			cityDisplayName,
			bannerIndex,
		} = this.props;
		const { imageUrl, redirectUrl } = banner;
		const style = {
			width: widthAsString,
			display: 'block',
			...singleBannerStyles,
		};
		const height = getBannerDimensions(pageType).height;
		const width = getBannerDimensions(pageType).width;

		return (
			<SliderImageWrapper
				style={style}
				as={redirectUrl ? 'a' : 'div'}
				href={redirectUrl ? redirectUrl : null}
				rel={redirectUrl ? 'noreferrer noopener' : null}
				target={redirectUrl ? '_blank' : null}
				className={`slider-image-wrapper ${isActive ? 'active' : ''}`}
			>
				<Conditional
					if={pageType === PAGE_TYPE.CITY && bannerIndex === 0}
				>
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
	}
}

export default Banner;
