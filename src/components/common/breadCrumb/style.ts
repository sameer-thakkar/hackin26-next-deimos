import styled, { css } from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ProductPageBreadCrumbWrapperCss = css`
	margin: 2.4rem auto 0.8rem;
	width: 120rem;
`;

export const StyledBreadCrumbWrapper = styled.div<{ $isProductPage?: boolean }>`
	display: flex;
	${({ $isProductPage }) => $isProductPage && ProductPageBreadCrumbWrapperCss}
	@media (max-width: 768px) {
		scrollbar-width: none;
		-ms-overflow-style: none;
		padding: 0 2.4rem;
		overflow-x: auto;
		overflow-y: hidden;
		&::-webkit-scrollbar {
			display: none;
		}
	}
`;

export const StyledBreadCrumb = styled.span`
	display: flex;
	justify-content: center;
	align-items: center;
	position: relative;
	svg.breadcrumb-icon {
		height: 1rem;
		margin: 0.3rem 0.8rem 0 0.8rem;
		color: ${colors.GREY_DS.G4};
		@media (max-width: 768px) {
			height: 0.9rem;
		}
	}
`;

export const StyledBreadCrumbText = styled.div<{ $underline?: boolean }>`
	color: ${colors.GREY_DS.G4};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	text-decoration: ${({ $underline }) => $underline && 'underline'};
	&.breadcrumb-ellipsis,
	&.breadsrumb-link {
		cursor: pointer;
	}
	&.breadcrumb-link {
		color: ${colors.GREY_DS.G4};
		text-decoration: ${({ $underline }) => $underline && 'underline'};
		&:hover {
			text-decoration: underline;
		}
	}
	&.fade-text {
		cursor: default;
		text-decoration: underline;
	}
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		width: max-content;
	}
`;

export const StyledBreadCrumbDropdown = styled.div<{
	$posX?: number;
	$posY?: number;
}>`
	position: absolute;
	z-index: 1000001;
	padding: 1rem;
	border-radius: 4px;
	top: ${({ $posY }) => `${$posY}px`};
	left: ${({ $posX }) => `${$posX}px`};
	background-color: #ffffff;
	width: 13.2rem;
	display: flex;
	flex-direction: column;
	gap: 0.8rem;
	border: 1px solid #e2e2e2;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
`;

export const StyledBreadCrumbDropdownItem = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	cursor: pointer;
	width: 100%;
	padding: 0.2rem;
`;
