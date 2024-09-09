/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BOTTOM_BAR_HEIGHT_MWEB = 6.8;
export const StyledCloseBtn = styled.button`
	display: flex;
	flex-direction: row;
	gap: 0.625rem;
	align-items: center;
	&.drawer-close-button {
		position: absolute;
		top: 32px;
		right: 32px;
		@media (min-width: 768px) {
			top: 39px;
			right: 39px;
		}
	}
	.read-more {
		font-family: halyard-text;
		font-size: 12px;
		font-weight: 500;
		line-height: 12px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: ${colors.WHITE + '99'};
	}
	svg {
		width: 32px;
		height: 32px;
		padding: 10px;
		border-radius: 32px;
		background-color: #6d02d980;
	}
`;
export const StyledBtnHeading = styled.h5`
	max-width: 60%;
	background: linear-gradient(180deg, #ffc7e2 0%, #ff8dc4 100%);
	background-clip: text;
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;

	font-family: halyard-display;
	font-size: 14px;
	font-weight: 500;
	line-height: 14px;
	letter-spacing: 0.6px;
	@media (min-width: 768px) {
		font-size: 16px;
		line-height: 18px;
	}
`;
export const StyledPopupBar = styled.div`
	@media (min-width: 768px) {
		padding: 19px 19px 0rem;
		border: 1px solid ${colors.PURPS}2b;
		background-color: ${colors.PURPS_LEVEL['25']}c0;
		border-top-left-radius: 24px;
		border-top-right-radius: 24px;
		border-bottom: none;
	}
	.popup-bar-container {
		width: 100%;
		position: relative;
		background-color: #330066;
		color: ${colors.WHITE};
		cursor: pointer;
		padding: 0.625rem 1.5rem ${BOTTOM_BAR_HEIGHT_MWEB + 1}rem;
		display: flex;
		flex-direction: row;
		gap: 0.625rem;
		align-items: center;
		justify-content: space-between;
		@media (min-width: 768px) {
			padding: 1.25rem;
			width: 412px;
			left: initial;
			bottom: 0;
			border-top-left-radius: 12px;
			border-top-right-radius: 12px;
			border-bottom: none;
			box-shadow: 0px 0px 28px 0px #6200c4 inset;
		}
	}
`;

export const StyledPopupDrawerContainer = styled.div`
	padding: 1.125rem 1.125rem 0rem;
	border: 1px solid ${colors.PURPS}2b;
	background-color: ${colors.PURPS_LEVEL['25']}c0;
	border-top-left-radius: 24px;
	border-top-right-radius: 24px;
	border-bottom: none;
	@media (min-width: 768px) {
		padding: 19px 19px 0rem;
	}
	.container {
		width: 412px;
		padding: 20px 20px 24px;
		border-top-left-radius: 12px;
		border-top-right-radius: 12px;
		border-bottom: none;
		background: #330066;
		box-shadow: 0px 0px 28px 0px #6200c4 inset;
		display: flex;
		gap: 1.5rem;
		align-items: flex-end;
		justify-content: space-between;
		@media (max-width: 768px) {
			width: 100%;
			padding: 0.875rem 0.875rem ${BOTTOM_BAR_HEIGHT_MWEB + 1.6}rem;
			align-items: flex-start;
		}
	}
`;
export const StyledContentContainer = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	@media (min-width: 768px) {
		width: 224px;
		gap: 1.125rem;
	}
	.book-heading {
		font-family: halyard-display;
		font-size: 24px;
		font-weight: 500;
		line-height: 28px;
		letter-spacing: 0px;
		text-align: left;
		background: linear-gradient(270deg, #ffffff 0%, #ff8dc4 100%);
		background: -webkit-linear-gradient(270deg, #ffffff 0%, #ff8dc4 100%);
		background-clip: text;
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		margin-bottom: 1.125rem;
		@media (max-width: 768px) {
			max-width: 15.9375rem;
			font-family: halyard-display;
			font-size: 20px;
			font-weight: 500;
			line-height: 24px;
			letter-spacing: 0px;
			text-align: left;
		}
	}
	.coupon-field-container {
		display: flex;
		flex-direction: row;
		gap: 0.625rem;
		align-items: center;
		justify-content: flex-start;
		margin-bottom: 1.125rem;

		@media (min-width: 768px) {
			gap: 0.75rem;
			flex-direction: column;
			align-items: flex-start;
			margin-bottom: initial;
		}
	}
	.book-subheading {
		font-family: halyard-display;
		font-size: 14px;
		font-weight: 500;
		line-height: 16px;
		letter-spacing: 1px;
		text-align: left;
		color: ${colors.WHITE};
		opacity: 0.8;
		text-transform: uppercase;
		max-width: 50%;
		@media (min-width: 768px) {
			max-width: initial;
		}
	}
`;

export const StyledCouponCodeField = styled.div`
	width: 223px;
	position: relative;
	padding: 12px;
	border-radius: 8px;
	background: linear-gradient(0deg, #28004f, #28004f),
		linear-gradient(0deg, #5301a5, #5301a5);
	border: 1px solid #5301a5;
	display: flex;
	gap: 1;
	align-items: center;
	justify-content: space-between;
	@media (max-width: 768px) {
		gap: 0.625rem;
		padding: 6px;
		width: initial;
	}

	.coupon-code-field {
		background: none;
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}

		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		}
	}

	.copy-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		gap: 4px;
		${getFontDetailsByLabel(TYPE_LABELS.MISC_BOOSTER)}
		color:${colors.WHITE};
		text-transform: uppercase;

		@media (min-width: 768px) {
			padding: 8px;
			background: #5301a5;
		}
	}
`;

export const StyledBookAppBtn = styled.button`
	padding: 11px 20px 13px 20px;
	border-radius: 8px;
	background: #ffc5e1;
	color: #330066;
	flex-basis: 50%;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)}
`;

export const StyledQRCodeContainer = styled.div`
	padding: 6px 2px 2px 2px;
	border-radius: 12px;
	border: 1px solid ${colors.GREY_DS.G8};
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	align-items: center;
	gap: 4px;

	.scan-me {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		color: ${colors.WHITE};
	}
	img.qr-code {
		border-radius: 12px;
	}
`;
