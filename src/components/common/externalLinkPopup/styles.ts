/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const ExternalLinkPopupWrapper = styled.div`
	display: inline-block;
	.text-content {
		text-decoration: underline;
		cursor: pointer;
	}
	position: relative;
`;

export const ModalWrapper = styled.div`
	@keyframes scaleUp {
		from {
			transform: scale(0.8);
		}
		to {
			transform: scale(1);
		}
	}
	@keyframes fadeInAnimation {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.core-modal-content {
		animation: scaleUp 300ms cubic-bezier(0, 0, 0.3, 1);
		width: 62.25rem;
		height: 37.5rem;
		min-width: auto;
		display: flex;
		justify-content: end;
		border-radius: 1rem;
		overflow: hidden;

		iframe,
		.pdf-document {
			height: calc(100% - 3.25rem);
			width: calc(100% + 1px);
			opacity: 0;
			animation: fadeInAnimation 300ms cubic-bezier(0, 0, 0.3, 1) forwards;
			animation-delay: 300ms;
			display: block;
		}

		.pdf-document {
			overflow-y: scroll;
			.react-pdf__Page {
				width: 100%;
				canvas {
					width: 100% !important;
				}

				.react-pdf__Page__textContent.textLayer,
				.react-pdf__Page__annotations.annotationLayer {
					max-width: 100vw;
				}
			}
			.react-pdf__message--error {
				height: 100%;
				width: 100%;
				display: flex;
				justify-content: center;
				align-items: center;
			}

			.error {
				display: flex;
				justify-content: center;
				align-items: center;
				height: 100%;
				width: 50%;
			}
		}

		img {
			height: calc(100% - 3.25rem);
			width: 100%;
			object-fit: contain;
		}

		.modal-close-button {
			top: 1rem;
			right: 1rem;
			height: 1.25rem;
			width: 1.25rem;

			margin: 0;
			svg {
				height: 1.25rem;
				width: 1.25rem;
			}
		}
	}
`;

export const DrawerWrapper = styled.div`
	position: absolute;
	z-index: 1000;

	.slideup-popup-content-wrapper {
		padding: 0;
	}
	.slideup-popup-content-wrapper .slideup-popup-slide-body {
		padding: 0;
		height: calc(100% - 3.25rem);
		width: 100%;
	}

	.popup-header {
		padding: 0 1.5rem;
		height: 3.25rem;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0;
		p {
			text-overflow: ellipsis;
			overflow: hidden;
			white-space: nowrap;
			max-width: 100%;
		}
	}
	iframe,
	.pdf-document {
		height: 100%;
		width: 100%;
	}

	.pdf-document {
		overflow-y: scroll;
		overflow-x: hidden;
		.react-pdf__Page {
			width: 100%;
			canvas {
				width: 100% !important;
			}

			.react-pdf__Page__textContent.textLayer,
			.react-pdf__Page__annotations.annotationLayer {
				max-width: 100vw;
			}
		}
		.react-pdf__message--error {
			height: 100%;
			width: 100%;
			display: flex;
			justify-content: center;
			align-items: center;
		}

		.error {
			display: flex;
			justify-content: center;
			align-items: center;
			height: 100%;
			width: 50%;
		}
	}

	img {
		height: 80%;
		width: 100%;
		object-fit: contain;
	}
`;

export const ModalHeader = styled.div`
	height: 3.25rem;
	width: 100%;
	display: flex;
	align-items: center;
	padding: 0 1rem;

	.modal-header {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
	}
`;

export const LoaderContainer = styled.div`
	height: 100%;
	width: 100%;
	justify-content: center;
	align-items: center;
	display: flex;
	position: absolute;
`;
