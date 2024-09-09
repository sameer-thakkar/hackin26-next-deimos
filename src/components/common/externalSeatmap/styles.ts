/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const commonStyles = `
	html {
		font-size: 10px;
	}
	
	.pk-number {
		height: 1.7rem !important;
		box-shadow: none !important;
		border-radius: 0.4rem;
		width: 2.2rem !important;
	}
	
	.seatmap-minimap, .minimap-toggle {
   		display: none;
	}

	.pk-number span {
		display: none !important;
	}

	#seat-selection .dropdown {
		width: 100%;
		border-radius: 0.6rem;	
		padding: 0.5rem 0;
		border: solid 0.1rem ${colors.GREY.E2};
		background: ${colors.WHITE};
		box-shadow: none;
	}

	#pc-list .dropdown {
		width: 26rem;
		border-radius: 0.4rem;
		padding: 0.5rem 0;
		border: solid 0.1rem ${colors.GREY.E2};
		background: ${colors.WHITE};
		box-shadow: none;
	}

	#zoom-in,
	#zoom-out {
		border-radius: 13.333rem;
		border: solid 0.13rem ${colors.GREY.E2};
		position: relative;
		width: 3.2rem;
		height: 3.2rem;
		overflow: hidden;
	}

	#zoom-in:after, 
	#zoom-out:after {
		content: url('/static/svg/minus.svg');
		z-index: 100;
		position: absolute;
		background: white;
		display: flex;
		color: black;
		width: 3.2rem;
		height: 3.2rem;
		top: 0;
		left: 0;
		font-size: 2rem;
		justify-content: center;
		align-items: center;
		flex-shrink: 0;
	}

	#zoom-in:after {
		content: url('/static/svg/plus.svg');
	}

	#seatmapShoppingCartBtnIntern {
		display: flex;
		width: 100%;
		padding: 0.8rem 1.2rem;
		justify-content: center;
		align-items: center;
		gap: 0.4rem;
		border-radius: 0.4rem;
		background: ${colors.PURPS};
		color: var(--brand-white, ${colors.WHITE});
		text-align: center;
		font-family: ${fonts.HALYARD};
		font-size: 1.4rem;
		font-style: normal;
		font-weight: 400;
		line-height: 1.6rem; /* 114.286% */
		letter-spacing: 0.02rem;
	}

	#pc-list .pc-list-button {
		border-radius: 0.4rem;
		border: solid 0.1rem ${colors.GREY.E2};
		background: ${colors.WHITE};
		width: 100%;
		padding: 1.2rem;
		box-sizing: border-box;
		height: unset;
	}

	#pc-list .title {	
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}

	#pc-list .pc-price-info {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
	}

	#pc-list .pc-list-text {
		padding: 0;
	}

	#pc-list .dropdown-arrow {
		margin-top: -0.2rem !important;
	}

	.seat-info {
		margin: 0.5rem 0;
	}

	.seat-selection-element {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.all-ticket-info {
		width: 100% !important;
	}

	.tooltipster-box {
		width: 17.5rem;
 		box-shadow: 0 0.2rem 0.8rem 0 rgba(0, 0, 0, 0.10);
  		border-radius: 0.4rem; 
  		padding: 1rem;
		overflow: hidden;
  		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.sm-tooltip {
		color: #333;
	}

	.sm-tooltip-pc-entry {
		display: flex;
	}

	.sm-tooltip-square {
		width: 2rem; 
		height: 2rem; 
		background-color: red; 
		margin-right: 1rem;
		border-radius: 0.2rem;
	}

	.fullwidth {
		flex-grow: 1;
	}

	.sm-tooltip-tt-name {
		font-weight: bold; 
		margin-bottom: 0.5rem; 
	}

	.sm-tooltip-tt-info {
		display: flex;
		justify-content: space-between;
	}

	.margin-left-auto {
		margin-left: auto;
	}

	.sm-tooltip-tt-price {
		font-weight: bold; 
		color: #333;
	}
`;

export const desktopStyles = `
	.container {
		background: ${colors.WHITE};
		padding: 0;
		height: 100%;
		box-sizing: border-box;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}

	#seat-selection {
		background: transparent;
		margin-top: 8.5rem;
		border: none;
		width: 30rem;
	}

	.seatmap-menu .seatmap-menu-points {
		height: 0;
		display: block;
	}

	#seat-selection .seatmap-menu-button {
		display: none;
	}

	.seatmap-form .seatmap-element {
		border: none !important;
		margin-top: -9rem !important;
	}

	.seatmap-form {
		width: 50%;
		margin: 0 auto !important;
		padding: 0;
		transform: translateX(-3rem);
	}

	.zoom-container {
		position: absolute;
		right: 31rem;
	}

	#seatmapMinimap {
		margin-left: 10rem !important;
		display: none !important;
	}

	.show-all {
		text-align: left !important; 
	}

	.seatMap .pc-list-container .dropdown li div.checkmark {
		color: #6F00FF;
	}

	.seat-selection-bottom-elements {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8rem;
		align-self: stretch;
		background: ${colors.WHITE};
		margin-top: 2rem;
		box-shadow: 0 -0.4rem 1.2rem 0 rgba(0, 0, 0, 0.1);
	}

	.all-ticket-info {
		width: 100% !important;
	}

	#seatmapShoppingCartBtnIntern .shoppingCartIcon {
		display: none;
	}

	.seatmap-menu {
		height: 0;
	}

	#seat-selection select {
		padding: 0.8rem !important;
		border-radius: 0.4rem;
		border: solid 0.1rem ${colors.GREY.E2};
	}

	.seat-selection-container .dropdown ul li .pk-number {
		float: unset !important;
		margin: 0;
	}

	.seat-selection-container-list {
		max-height: calc(100vh - 30rem) !important;
		overflow: scroll;
	}

	#pc-list {
		width: 26.5rem;
		box-sizing: border-box;
		margin-left: -0.1rem !important;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
	}
`;

export const mobileStyles = `
	.container {
		background: ${colors.GREY.F8};
		padding: 0;
		position: relative;
		height: 100% !important;
	}

	.seatmap-menu {
		width: 100% !important;
		min-width: 0 !important;
		position: unset !important;
	}

	#seat-selection {
		background: transparent;
		border: none;
		position: absolute;
		width: 100%;
		bottom: 0;
		z-index: 100;
	}

	#seat-selection .seatmap-menu-button {
		display: none;
	}

	#seat-selection .dropdown {
		transform: translateY(-100%);
		margin-top: 3rem;
		z-index: 100;
	}

	.seatMap .label {
		background: none;
	}

	#pc-list {
		width: 100%;
		box-sizing: border-box;
		margin-left: -0.1rem !important;
		z-index: 1000;
	}

	#pc-list .pc-list-button {
		border-radius: 0.4rem;
		border: solid 0.1rem ${colors.GREY.E2};
		background: ${colors.WHITE};
		width: 100%;
		padding: 1.2rem;
		box-sizing: border-box;
		height: unset;
	}

	#pc-list .pc-list-text {
		padding: 0;
	}

	#pc-list .dropdown-arrow {
		margin-top: -0.2rem !important;
	}

	.seatmap-form .seatmap-element {
		border: none !important;
	}

	.seatmap-form {
		width: 100%;
		margin: 0 auto;
		margin-top: 0;
	}

	.zoom-container {
		position: absolute;
		left: 0;
		top: 6rem;
	}

	.zoom-container #zoom {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	#seatmapMinimap {
		margin-left: 10rem !important;
		display: none !important;
	}

	.show-all {
		text-align: left !important;
	}

	.seatMap .pc-list-container .dropdown li div.checkmark {
		color: #6f00ff;
	}

	.seat-selection-bottom-elements {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8rem;
		align-self: stretch;
		background: ${colors.WHITE};
		box-shadow: 0 -0.4rem 1.2rem 0 rgba(0, 0, 0, 0.1);
	}

	.seat-selection-container-list {
		max-height: 20rem !important;
		overflow: scroll;
	}

	#seatmapShoppingCartBtnIntern .shoppingCartIcon {
		display: none;
	}

	#seat-selection select {
		padding: 0.8rem !important;
		border-radius: 0.4rem;
		border: 0.1rem solid ${colors.GREY.E2};
	}

	.seat-selection-container .dropdown ul li .pk-number {
		float: unset !important;
		margin: 0;
	}
`;

export const IframeWrapper = styled.div`
	height: 100%;
	background: ${colors.WHITE};
	width: 100%;
	iframe {
		width: 100%;
		height: 100%;
	}
`;
