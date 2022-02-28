/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import DangerousHTML from 'Components/common/dangerousHTML';
import LazyImage from 'Components/common/lazyImage';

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
	top: 2.4em;
	left: 2.4em;
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	max-width: 85%;
`;

const BannerSubHeading = styled.h2`
	margin-top: 12px;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	max-width: 75%;
`;

class BannerComp extends React.Component {
	static propTypes = {
		banner: PropTypes.object,
		swipeOnly: PropTypes.bool,
		style: PropTypes.object,
		renderImage: PropTypes.bool,
		pageType: PropTypes.string,
	};

	getBannerHtml = () => {
		const {
			banner: { imageUrl, imageHtml, alt },
			swipeOnly,
			style,
			pageType,
			isMobile,
			cityDisplayName,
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
				<Conditional if={pageType === PAGE_TYPE.CITY}>
					<BannerTextContainer>
						<BannerHeading>
							{strings.formatString(
								strings.BANNER_CITY.HEADING,
								cityDisplayName,
							)}
						</BannerHeading>
						<BannerSubHeading>
							{strings.formatString(
								strings.BANNER_CITY.SUB_HEADING,
								cityDisplayName,
							)}
						</BannerSubHeading>
					</BannerTextContainer>
				</Conditional>
				<LazyImage
					url={imageUrl}
					alt={alt || imageUrl}
					width={width}
					height={height}
					render={false}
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
