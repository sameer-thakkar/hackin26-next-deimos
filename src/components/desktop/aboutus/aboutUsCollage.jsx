import React from 'react';
import ImageUtils from 'Utils/imageUtils';
import Modal from 'Utils/modalUtils';

const AboutUsCollage = () => (
	<div className='collage-wrapper'>
		<div className='collage-part-1'>
			<div
				className='collage-img half-width'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/12.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/12.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img half-width'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/11.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/11.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img rectangle'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/25.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/25.jpg',
						),
					})
				}
			/>
		</div>
		{/*
		 */}
		<div className='collage-part-2'>
			<div
				className='collage-img'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/21.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/21.jpg',
						),
					})
				}
			/>
		</div>
		{/*
		 */}
		<div className='collage-part-3'>
			<div
				className='collage-img'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/8.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/8.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img'
				style={{
					backgroundImage: `url(${ImageUtils.getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/9.jpg',
					)})`,
				}}
				onClick={() =>
					Modal.showModal({
						type: 'image',
						imageUrl: ImageUtils.getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/9.jpg',
						),
					})
				}
			/>
		</div>
	</div>
);

export default AboutUsCollage;
