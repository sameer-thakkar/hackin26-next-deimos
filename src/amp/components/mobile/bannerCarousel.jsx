import React from 'react';
import PropTypes from 'prop-types';
import Image from '../common/image';

class BannerCarousel extends React.PureComponent {
	static propTypes = {
		banners: PropTypes.object,
		className: PropTypes.string,
	};

	getBanners() {
		return this.props.banners.map((banner, i) => (
			<Image
				key={i}
				url={banner.get('imageUrl')}
				width={400}
				height={250}
				role='presentation'
			/>
		));
	}

	render() {
		return (
			<div
				className={`banner-wrapper banner-swipe ${this.props.className}`}
				ref={div => {
					this.bannerWrapper = div;
				}}
			>
				<amp-carousel
					width='400'
					height='250'
					layout='responsive'
					type='slides'
					autoplay=''
					delay='1500'
				>
					{this.getBanners()}
				</amp-carousel>
			</div>
		);
	}
}

export default BannerCarousel;
