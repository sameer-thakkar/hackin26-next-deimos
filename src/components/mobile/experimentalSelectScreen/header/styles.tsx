/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import TYPE_LABELS from 'Static/typography/labels';

export const HeaderWrapper = styled.div<{ $imageUrl: string }>`
	height: 8.1875rem;
	background: linear-gradient(
			180deg,
			rgba(0, 0, 0, 0.56) 0%,
			rgba(0, 0, 0, 0.8) 100%
		),
		url(${({ $imageUrl }) => $imageUrl});
	background-size: cover;
	background-position: center;
	padding: 1rem;
	display: flex;
	flex-direction: column;

	button {
		width: fit-content;
	}

	.page-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: white;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		margin-top: auto;
	}
`;

export const IconWrapper = styled.div`
	position: absolute;
	top: 1rem;
	left: 1rem;
`;

export const WhiteHeader = styled.div<{ $showHeader: boolean }>`
	position: fixed;
	top: 0;
	left: 0;
	z-index: 10;
	width: 100%;
	transform: ${({ $showHeader }) =>
		$showHeader ? 'translateY(0)' : 'translateY(-100%)'};
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
`;
