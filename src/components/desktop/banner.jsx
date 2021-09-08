import React from 'react';
import PropTypes from 'prop-types';
import Image from '../common/image';
import { getBannerDimensions } from 'Utils/gen';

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
		} = this.props;
		const { imageUrl, redirectUrl } = banner;
		const style = {
			width: widthAsString,
			display: 'block',
			...singleBannerStyles,
		};

		const height = getBannerDimensions(pageType).height;
		const width = getBannerDimensions(pageType).width;

		return redirectUrl ? (
			<a
				className={`slider-image-wrapper ${isActive ? 'active' : ''}`}
				style={style}
				href={redirectUrl}
				rel='noreferrer noopener'
				target='_blank'
			>
				<Image
					url={imageUrl}
					height={height}
					width={width}
					render={renderImage}
					role='presentation'
				/>
			</a>
		) : (
			<div
				style={style}
				className={`slider-image-wrapper ${isActive ? 'active' : ''}`}
			>
				<Image
					url={imageUrl}
					height={height}
					width={width}
					render={renderImage}
					role='presentation'
				/>
			</div>
		);
	}
}

export default Banner;
