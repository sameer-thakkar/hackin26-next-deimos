import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Image from '../core/common/image';

class Banner extends React.PureComponent {
	static propTypes = {
		banner: PropTypes.object.isRequired,
		widthAsString: PropTypes.string.isRequired,
		isActive: PropTypes.bool.isRequired,
		renderImage: PropTypes.bool,
	};

	render() {
		const { banner, widthAsString, isActive, renderImage } = this.props;
		const { imageUrl, redirectUrl } = banner;
		const style = {
			width: widthAsString,
			display: 'block',
		};
		return redirectUrl ? (
			<Link prefetch={false} href={redirectUrl} prefetch={false}>
				<a
					className={`slider-image-wrapper ${
						isActive ? 'active' : ''
					}`}
					style={style}
					rel='noreferrer noopener'
					target='_blank'
				>
					<Image
						url={imageUrl}
						height={334}
						render={renderImage}
						role='presentation'
					/>
				</a>
			</Link>
		) : (
			<div
				style={style}
				className={`slider-image-wrapper ${isActive ? 'active' : ''}`}
			>
				<Image
					url={imageUrl}
					height={334}
					render={renderImage}
					role='presentation'
				/>
			</div>
		);
	}
}

export default Banner;
