/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import DangerousHTML from 'Components/common/dangerousHTML';
import Image from 'Components/common/image';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Utilities */
import { getBannerDimensions } from 'Utils/gen';

/* Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import Conditional from 'Components/common/conditional';

const BannerTextContainer = styled.div`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 3.2rem;
	left: 3.2em;
	right: 3.2rem;
	z-index: 1;
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

class BannerComp extends React.Component {
	static propTypes = {
		banner: PropTypes.object,
		swipeOnly: PropTypes.bool,
		style: PropTypes.object,
		renderImage: PropTypes.bool,
		pageType: PropTypes.string,
		bannerIndex: PropTypes.number,
	};

	getBannerHtml = () => {
		const {
			banner: { imageUrl, imageHtml, alt },
			swipeOnly,
			style,
			pageType,
			isMobile,
			cityDisplayName,
			bannerIndex,
		} = this.props;
		const height = getBannerDimensions(pageType, isMobile).height;
		const width = getBannerDimensions(pageType, isMobile).width;
		const heightOverrideClass =
			pageType === PAGE_TYPE.EXPERIENCE ? 'product-banner' : '';
		return (
			<div
				className={`banner-image ${heightOverrideClass}${
					swipeOnly ? ' visible' : ''
				}`}
				style={style}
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
					</BannerTextContainer>
				</Conditional>
				<Image
					src={imageUrl}
					alt={alt || imageUrl}
					width={width}
					height={height}
					priority={bannerIndex === 0}
					role='presentation'
				/>
				{this.getImageHtml(imageHtml)}
			</div>
		);
	};

	getImageHtml = imageHtml =>
		imageHtml ? (
			<DangerousHTML className='banner-content' html={imageHtml} />
		) : null;

	render() {
		const { banner } = this.props;
		const { redirectUrl } = banner;
		return redirectUrl ? (
			<Link prefetch={false} href={redirectUrl}>
				<a>{this.getBannerHtml()}</a>
			</Link>
		) : (
			this.getBannerHtml()
		);
	}
}

export default BannerComp;
