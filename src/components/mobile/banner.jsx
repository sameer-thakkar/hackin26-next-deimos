import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import DangerousHTML from '../common/dangerousHTML';
import { PAGE_TYPE } from 'Constants/constants';
import LazyImage from '../common/lazyImage';
import { getBannerDimensions } from 'Utils/gen';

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
