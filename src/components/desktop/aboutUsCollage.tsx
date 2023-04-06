import React from 'react';
import styled from 'styled-components';

import { getImgixCarouselImageUrl } from 'Utils/imageUtils';
import { showModal } from 'Utils/modalUtils';

const CollageWrapper = styled.div`
	max-width: 1200px;
	display: inline-block;
	margin: 60px 0 0;
	width: 100%;

	.collage-img {
		float: left;
		width: 100%;
		padding-top: 100%;
		background-size: cover;
		background-position: center;
		cursor: pointer;

		&.half-width {
			width: 50%;
			padding-top: 50%;
		}

		&.rectangle {
			padding-top: 50%;
		}
	}

	.collage-part-1,
	.collage-part-2 {
		width: 40%;
		display: inline-block;
	}

	.collage-part-3 {
		width: 20%;
		display: inline-block;
	}
`;

const AboutUsCollage = () => (
	<CollageWrapper className='collage-wrapper'>
		<div className='collage-part-1'>
			<div
				className='collage-img half-width'
				style={{
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/12.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/12.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img half-width'
				style={{
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/11.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/11.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img rectangle'
				style={{
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/25.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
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
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/21.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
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
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/8.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/8.jpg',
						),
					})
				}
			/>
			<div
				className='collage-img'
				style={{
					backgroundImage: `url(${getImgixCarouselImageUrl(
						'https://cdn-imgix.headout.com/assets/images/office/9.jpg',
					)})`,
				}}
				onClick={() =>
					showModal({
						type: 'image',
						imageUrl: getImgixCarouselImageUrl(
							'https://cdn-imgix.headout.com/assets/images/office/9.jpg',
						),
					})
				}
			/>
		</div>
	</CollageWrapper>
);

export default AboutUsCollage;
