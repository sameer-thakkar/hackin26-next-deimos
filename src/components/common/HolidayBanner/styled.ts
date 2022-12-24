import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';

export const BannerContainer = styled.div`
	position: relative;

	@media (max-width: 768px) {
		width: calc(100vw - 4.8em);
		margin: 2.4em 0;
	}
`;

export const MainContentContainer = styled.div`
	background: #f3e9ff;
	border-radius: 12px;
	height: 184px;
	position: relative;

	@media (max-width: 768px) {
		height: 280px;
		overflow: hidden;
	}
`;

export const TextAndCTAContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: start;

	position: absolute;
	left: 48px;
	top: 25px;

	h1 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		margin-bottom: 4px;
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin-bottom: 12px;
	}

	@media (max-width: 768px) {
		top: 24px;
		left: 16px;
		width: calc(100vw - 4.8em - 32px);

		h1 {
			font-size: 18px;
		}

		h2 {
			font-size: 14px;
		}
	}
`;

export const ShadowGiftsContainer = styled.span`
	position: absolute;
	bottom: 0;
	right: 0;
	border-bottom-right-radius: 12px;
	overflow: hidden;

	@media (max-width: 768px) {
		border-bottom-left-radius: 12px;
	}
`;

export const LottieContainer = styled.div`
	position: absolute;
	bottom: 0;
	right: 120px;
	height: 216px;
	width: 255px;
	pointer-events: none;

	@media (max-width: 768px) {
		right: 24px;
		height: 185px;
		width: 218px;
	}
`;

export const ConditionsContainer = styled.span`
	position: absolute;
	left: 48px;
	bottom: 7px;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_XS)};
	font-size: 10px !important;
	color: #888888;
	line-height: 1.6 !important;

	@media (max-width: 768px) {
		position: relative;
		left: 0;
		top: 6px;
	}
`;
