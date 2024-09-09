/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const BottomSheetHeader = styled.div<{ $isPaxSelection: boolean }>`
	padding: 1rem;
	padding-top: 1.5rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	border-bottom: 0.0625rem solid ${colors.GREY.E2};
	width: 100%;
	box-sizing: border-box;

	.close-icon {
		height: 1.25rem;
		width: 1.25rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.heading-wrapper {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;

		.arrow-container {
			display: flex;
			align-items: center;
			justify-content: center;
			margin-top: -0.0625rem;
			transform: ${({ $isPaxSelection }) =>
				!$isPaxSelection ? 'translateX(-2rem)' : 'translateX(0)'};
			transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1) 400ms;
			border: none;
			background: ${colors.WHITE};
		}
	}

	.content {
		width: 100%;
		overflow: hidden;
		transform: ${({ $isPaxSelection }) =>
			!$isPaxSelection ? 'translateX(-28px)' : 'translateX(0)'};
		transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1) 400ms;

		div {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
			color: ${colors.GREY_DS.G2};
			width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.arrow-container .content h4 {
		will-change: transform;
		backface-visibility: hidden;
	}
`;

export const ContentWrapper = styled.div<{
	$isPaxSelection: boolean;
	$isInfoOpen?: boolean;
}>`
	display: flex;
	width: 200vw;
	background: ${colors.WHITE};
	position: relative;
	z-index: ${({ $isInfoOpen }) => ($isInfoOpen ? '101' : '1')};
	transform: ${({ $isPaxSelection }) =>
		$isPaxSelection ? 'translateX(-50%)' : 'translateX(0)'};
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1) 100ms;
	will-change: transform;
`;

export const TimeListWrapper = styled.div<{ $shortenHeight: boolean }>`
	padding: 1rem;
	width: 100vw;
	padding-bottom: 0;
	height: ${({ $shortenHeight }) =>
		$shortenHeight ? 'calc(85dvh - 6.5rem)' : 'calc(85dvh - 3.5rem)'};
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
		margin-bottom: 1.25rem;
	}
`;

export const PaxListWrapper = styled.div`
	width: 100vw;
	height: calc(85dvh - 8.75rem);
	padding-bottom: 0;
	overflow: auto;
	flex-shrink: 0;
`;

export const LoadingWrapper = styled.div`
	position: absolute;
	height: 100%;
	width: 100%;
	top: 5.375rem;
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
