import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BottomSheetHeader = styled.div<{ $isPaxSelection: boolean }>`
	padding: 1.6rem;
	display: flex;
	gap: 1.6rem;
	justify-content: space-between;
	border: 0.1rem solid ${colors.GREY.E2};
	width: 100%;
	box-sizing: border-box;
	.close-icon {
		height: 2rem;
		width: 2rem;
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
	}
	.heading-wrapper {
		display: flex;
		gap: ${({ $isPaxSelection }) => ($isPaxSelection ? '1.2rem' : '0')};
		width: 90%;
		flex-grow: 0;
		transform: ${({ $isPaxSelection }) =>
			$isPaxSelection ? 'translateX(0)' : 'translateX(-1.2rem)'};
		transition: all 300ms cubic-bezier(0.7, 0, 0.3, 1) 500ms;
		.arrow-container {
			height: 1.6rem;
			width: 1.6rem;
			flex-shrink: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			margin-top: 0.1rem;
			transform: ${({ $isPaxSelection }) =>
				!$isPaxSelection ? 'scaleX(0)' : 'scaleX(1)'};
			transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1) 500ms;
			transform-origin: left;
		}
	}
	.content {
		width: 100%;
		overflow: hidden;
		h4 {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
			line-height: 21px;
			color: ${colors.GREY_DS.G2};
			width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			flex-grow: 0;
			flex-shrink: 0;
		}
		.selection {
			margin-top: 1.2rem;
			display: flex;
			align-items: center;
			gap: 0.8rem;
			p {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
				color: ${colors.GREY_DS.G3};
				line-height: 21px;
			}
		}
	}
`;

export const ContentWrapper = styled.div<{ $isPaxSelection: boolean }>`
	display: flex;
	width: 200vw;
	background: ${colors.WHITE};
	transform: ${({ $isPaxSelection }) =>
		$isPaxSelection ? 'translateX(-50%)' : 'translateX(0)'};
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1) 100ms;
`;

export const TimeListWrapper = styled.div<{ $shortenHeight: boolean }>`
	padding: 1.6rem;
	width: 100vw;
	padding-bottom: 0;
	height: ${({ $shortenHeight }) =>
		$shortenHeight ? 'calc(90dvh - 12rem)' : 'calc(90dvh - 6.4rem)'};
	overflow: auto;
	flex-shrink: 0;
	&::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;
	.pax-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		color: ${colors.GREY[44]};
		margin-bottom: 2rem;
	}
`;

export const PaxListWrapper = styled.div`
	padding: 1.6rem;
	width: 100vw;
	height: calc(90dvh - 14rem);
	padding-bottom: 0;
	overflow: auto;
	flex-shrink: 0;
`;

export const LoadingWrapper = styled.div`
	position: absolute;
	height: 100%;
	width: 100%;
	top: 8.6rem;
	left: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	background: ${colors.WHITE};
	z-index: 100;
	.loader {
		transform: translateY(-150%);
	}
`;
