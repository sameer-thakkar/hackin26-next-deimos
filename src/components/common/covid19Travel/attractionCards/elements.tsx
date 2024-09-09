/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

export const StyledCardRow = styled.div`
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	grid-gap: 24px;
	margin-bottom: 24px;
	@media (max-width: 768px) {
		grid-template-columns: repeat(2, 1fr);
	}
`;

export const Card = styled.div`
	position: relative;
	height: 206px;
	cursor: pointer;
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 4px;
	}
	@media (max-width: 768px) {
		height: 120px;
	}
`;

export const CardBG = styled.div`
	width: 100%;
	height: 100%;
	position: absolute;
	background: linear-gradient(
		180deg,
		rgba(0, 0, 0, 0) 0%,
		rgba(0, 0, 0, 0) 0.01%,
		rgba(0, 0, 0, 0.0103177) 59.96%,
		#000000 100%
	);
	border-radius: 8px;
`;

export const newRulesCss = css`
	position: absolute;
	top: 24px;
	left: 24px;
	color: white;
	background: #353535;
	border-radius: 2px;
	padding: 5px 8px;
	font-family: Avenir;
	font-weight: 500;
	font-size: 12px !important;
	line-height: 10px !important;
	@media (max-width: 768px) {
		top: 12px;
		left: 12px;
	}
`;

export const CardTitle = styled.div`
	font-family: Graphik;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
	color: white;
	position: absolute;
	bottom: 24px;
	left: 24px;
	@media (max-width: 768px) {
		font-size: 16px;
		bottom: 10px;
		right: 10px;
		left: 10px;
	}
`;

export const IndicatorTriangle = styled.div`
	position: absolute;
	transform: translateX(-50%);
	top: 99.5%;
	left: 50%;
	display: grid;
	::after,
	::before {
		border-width: 0;
		transition: all 0.5s ease;
	}
	::after,
	::before {
		border-color: transparent transparent #c4c4c4 transparent;
		border-style: solid;
		border-width: 13px;
		content: '';
		grid-row: 1;
		grid-column: 1;
		align-self: end;
		justify-self: center;
	}
	::after {
		border-color: transparent transparent #fff transparent;
		border-width: 13px;
		transform: translateY(2px);
	}
`;

export const ContentWrapper = styled.div`
margin: 16px 0 42px 0;
padding-top 32px;
border-top: 1px solid #c4c4c4;
`;

export const Content = styled.div`
	margin-bottom: 32px;
	p {
		margin-bottom: 24px;
	}
`;

export const ContentHeading = styled.div`
	font-family: Graphik;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
	margin-bottom: 8px;
`;

export const SafetyMeasureTagWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(6, auto);
	grid-gap: 12px;
	width: max-content;
	margin: 16px 0 24px 0;
	@media (max-width: 768px) {
		grid-template-columns: auto;
	}
`;

export const ViewMoreButton = styled.button`
	font-family: Graphik;
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	color: #8000ff;
	border: solid 1px #8000ff;
	padding: 10px 20px;
	border-radius: 25px;
	background: transparent;
	svg {
		width: 15px;
		margin-left: 10px;
		display: inline;
		path {
			stroke: #8000ff;
		}
	}
	@max-width (max-width: 768px) {
		font-size: 14px;
		line-height: 16px;
	}
`;
