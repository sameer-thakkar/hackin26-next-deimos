import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import { PAGE_TYPES } from 'Constants/constants';
import LazyImage from 'Components/core/common/lazyImage';
import Gen from 'Utils/gen';

class BannerComp extends React.Component {
	static propTypes = {
		banner: PropTypes.object.isRequired,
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
		} = this.props;
		const height = Gen.getBannerDimensions(pageType).height;
		const width = Gen.getBannerDimensions(pageType).width;
		const heightOverrideClass =
			pageType === PAGE_TYPES.PRODUCT ? 'product-banner' : '';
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
