/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { MapContainer } from 'Containers/common/hohoExperiencePage/routeMap/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const ChildWrapper = styled.div`
	display: flex;
	width: 100%;
`;

export const ScrollableTabsWrapper = styled.div``;

export const TabNames = styled.div`
	display: flex;
	width: 100%;
	justify-content: flex-start;
	.tab-name {
		margin-right: 1rem;
	}

	@media (max-width: 768px) {
		.tab-name {
			margin-right: 1.5rem;
		}
		padding: 0 1.5rem;
	}
`;

export const TabNamesWrapper = styled.div`
	width: 100%;
	background-color: ${COLORS.BRAND_COLORS.WHITE};
	border-bottom: solid 1px ${COLORS.GRAY.G6};
	margin-bottom: 1.75rem;
	::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;
`;

export const TabNamesContent = styled.div`
	height: 3.25rem;
	width: 100%;
	display: flex;
	justify-content: flex-start;
	gap: 2rem;

	z-index: 1;
	align-items: center;
	::-webkit-scrollbar {
		display: none;
	}
	-ms-overflow-style: none;
	scrollbar-width: none;
`;

export const TabName = styled.span<{
	$isActive: boolean;
}>`
	&.tab-name {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${COLORS.GRAY.G3};
		cursor: pointer;
		${({ $isActive }) =>
			$isActive &&
			`
        color: ${COLORS.GRAY.G1};

		:hover, :active {
			color: ${COLORS.GRAY.G1} !important;
		}
    `}
	}
`;

export const ScrollableTabsContentWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 3rem;
	width: 100%;
	overflow-x: hidden;
	${MapContainer} {
		z-index: 0;
	}

	@media (max-width: 768px) {
		width: calc(100% - (5.46vw * 2));
		max-width: 1200px;
		margin: auto;
	}
`;

export const ActiveTabNameUnderline = styled.div`
	height: 0.125rem;
	width: 4.0625rem;
	background-color: ${COLORS.GRAY.G1};
	position: absolute;
	bottom: -1px;
	transition: all 0.3s ease-in-out;
`;
