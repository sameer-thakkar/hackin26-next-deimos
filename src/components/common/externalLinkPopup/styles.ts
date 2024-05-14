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
		width: 99.6rem;
		height: 60rem;
		min-width: auto;
		display: flex;
		justify-content: end;
		border-radius: 1.6rem;
		overflow: hidden;
		iframe {
			height: 100%;
			width: calc(100% + 1px);
			opacity: 0;
			animation: fadeInAnimation 300ms cubic-bezier(0, 0, 0.3, 1) forwards;
			animation-delay: 300ms;
			display: block;
		}

		.modal-close-button {
			top: 1.6rem;
			right: 1.6rem;
			height: 2rem;
			width: 2rem;

			margin: 0;
			svg {
				height: 2rem;
				width: 2rem;
			}
		}
	}
`;

export const DrawerWrapper = styled.div`
	position: absolute;
	.slideup-popup-content-wrapper {
		padding: 0;
	}
	.slideup-popup-content-wrapper .slideup-popup-slide-body {
		padding: 0;
		height: calc(100% + 1px);
		width: 100%;
	}

	.popup-header {
		padding: 0 2.4rem;
		height: 5.2rem;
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
	iframe {
		height: 100%;
		width: 100%;
	}
`;

export const ModalHeader = styled.div`
	height: 5.2rem;
	width: 100%;
	display: flex;
	align-items: center;
	padding: 0 1.6rem;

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
