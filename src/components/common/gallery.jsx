import React from 'react';
import PropTypes from 'prop-types';
import ImageUtils from 'Utils/imageUtils';

class Gallery extends React.Component {
	static propTypes = {
		imageURLs: PropTypes.array.isRequired,
	};

	shouldComponentUpdate() {
		return false;
	}

	createGallery() {
		const len = this.props.imageURLs.length;
		const gallery = [];
		if (len <= 1) {
			return '';
		}
		for (let i = 1; i < len && i < 4; i++) {
			const divStyle = {
				top: `${12 - i * 7}px`,
				left: `${12 - i * 7}px`,
				zIndex: `${len - i}`,
			};
			gallery.push(
				<div
					className='banner-gallery-image-wrapper'
					key={i}
					style={divStyle}
				>
					<div
						className='banner-gallery-image'
						style={{
							backgroundImage: `url(${ImageUtils.getImgixCompressedImageUrl(
								this.props.imageURLs[i],
							)})`,
						}}
					/>
				</div>,
			);
		}
		return gallery;
	}

	updateGallery = event => {
		const targ = event.target;
		const targs = document.querySelectorAll('.gallery .gallery-view-image');
		const img = document.querySelector('.gallery .gallery-image');
		const url = targ.getAttribute('data-url');
		[...targs].map(val => {
			val.className = 'gallery-view-image'; // eslint-disable-line no-param-reassign
			return true;
		});
		targ.className = 'gallery-view-image active';
		setTimeout(() => {
			img.style.opacity = '0';
			setTimeout(() => {
				img.setAttribute('src', url);
				img.style.opacity = '1';
			}, 200);
		}, 200);
	};

	createGalleryView(url, i) {
		return (
			<div
				className={
					i === 0 ? 'gallery-view-image active' : 'gallery-view-image'
				}
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCompressedImageUrl(
						url,
					)})`,
				}}
				data-url={ImageUtils.getImgixCompressedImageUrl(url)}
				key={i}
				onClick={this.updateGallery}
			/>
		);
	}

	showGallery = () => {
		const galleryWrapper = document.querySelector('.gallery-wrapper');
		galleryWrapper.style.display = 'block';
		setTimeout(() => {
			galleryWrapper.style.opacity = '1';
		}, 1);
	};

	stopPropagation = event => {
		event.stopPropagation();
	};

	hideGallery = () => {
		const galleryWrapper = document.querySelector('.gallery-wrapper');
		galleryWrapper.style.opacity = '0';
		setTimeout(() => {
			galleryWrapper.style.display = 'none';
		}, 300);
	};

	render() {
		return (
			<div className='banner-wrapper'>
				<div
					className='banner-image visible'
					style={{
						backgroundImage: `url(${ImageUtils.getImgixCompressedImageUrl(
							this.props.imageURLs[0],
						)})`,
					}}
				>
					<div className='banner-gallery' onClick={this.showGallery}>
						{this.createGallery()}
						<p className='banner-gallery-text'>See all Photos</p>
					</div>
				</div>
				<div className='gallery-wrapper' onClick={this.hideGallery}>
					<div className='gallery-container'>
						<div className='gallery' onClick={this.stopPropagation}>
							<span
								className='close-gallery'
								onClick={this.hideGallery}
							>
								&times;
							</span>
							<div className='gallery-image-wrapper'>
								<img
									className='gallery-image'
									src={ImageUtils.getImgixCompressedImageUrl(
										this.props.imageURLs[0],
									)}
									alt=''
								/>
							</div>
							<div className='gallery-view'>
								{this.props.imageURLs.map(
									this.createGalleryView,
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default Gallery;
