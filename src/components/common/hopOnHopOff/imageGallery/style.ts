/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { Slide, SlidesWrapper } from 'Components/common/customSwiper/styles';
import {
	CaptionContainer,
	MainMediaContainer,
	PhotoGalleryHeader,
	PhotoGalleryMediaContainer,
	PhotoGallerySidebar,
	PhotoGalleryWrapper,
	PreviewContainer,
} from 'Components/desktop/photoGallery/style';

import TYPE_LABELS from 'Static/typography/labels';

export const ImageGalleryWrapper = styled.div`
	display: grid;
	margin-top: 0.5rem;
	grid-template-columns: 1.38fr 1fr 1fr;
	grid-template-rows: auto auto;
	grid-column-gap: 0.5rem;
	grid-row-gap: 0.5rem;

	.image-wrapper {
		width: 8.875rem;
		height: 8.9375rem;
		border-radius: 0.5rem;
		position: relative;
		cursor: pointer;
		img {
			width: 100%;
			height: 100%;
			border-radius: 0.5rem;

			object-fit: cover;
		}
	}
	& > .image-wrapper:first-child {
		width: 25.875rem;
		height: 18.375rem;
		grid-column: 1;
		grid-row: 1 / span 2;
	}

	@media (max-width: 768px) {
		grid-template-rows: 2.03fr 1fr;
		grid-template-columns: auto auto;

		.image-wrapper {
			width: 100%;
			height: max-content;
		}
		& > .image-wrapper:first-child {
			width: 100%;
			height: max-content;

			grid-row: 1;
			grid-column: 1 / span 2;
		}

		${PhotoGalleryWrapper} {
			.core-modal-content {
				height: 100%;
				.gallery-modal {
					display: flex;
					flex-direction: column;
					justify-content: space-between;

					height: 100%;
					width: 100vw;

					padding: 1.8125rem 0 3.6875rem 0;

					${PhotoGalleryHeader} {
						padding: 0 1.5rem;
						h2 {
							${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
						}

						button {
							height: 1.875rem;
							width: 1.875rem;
						}
					}

					${PhotoGalleryMediaContainer} {
						display: flex;
						flex-direction: column;

						${MainMediaContainer} {
							width: 100vw;
							height: 14.625rem;

							${SlidesWrapper} {
								border-radius: 0;

								${Slide} {
									width: 100vw;
									height: 14.625rem;
									img {
										width: 100vw !important;
										height: 14.625rem !important;
									}
								}
							}
						}

						.separator {
							display: none;
						}

						${PhotoGallerySidebar} {
							width: 100vw;
							height: max-content;
							padding: 0;
							overflow: scroll;

							${PreviewContainer} {
								flex-direction: row;
								flex-wrap: nowrap;
								width: max-content;
								padding: 0 1.5rem;
								li {
									height: 3.125rem;
									width: 5rem;
									border-radius: 0.25rem;

									img {
										border-radius: 0.25rem;
									}
								}
							}
						}
					}

					${CaptionContainer} {
						display: none;
					}
				}
			}
		}
	}
`;

export const ViewMoreOverlay = styled.div`
	position: absolute;
	top: 0;
	display: flex;
	flex-direction: column;
	justify-content: end;
	align-items: flex-end;

	padding: 0 0.375rem 0.375rem 0;

	height: 100%;
	width: 100%;
	border-radius: 0.5rem;

	background-color: #00000066;
	cursor: pointer;

	@media (max-width: 768px) {
		justify-content: center;
		align-items: center;
		padding: 0;
	}
`;

export const ShowAllPhotosButton = styled.div`
	min-width: 7.25rem;
	border-radius: 0.25rem;
	display: flex;
	align-items: center;
	padding: 0.375rem;
	cursor: pointer;

	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
	color: ${COLORS.GRAY.G2};
	background-color: ${COLORS.BRAND_COLORS.WHITE}CC;

	svg {
		height: 0.875rem;
		width: 0.875rem;
		margin-right: 0.25rem;
	}
`;
