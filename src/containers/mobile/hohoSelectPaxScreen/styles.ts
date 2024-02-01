import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const NAVBAR_HEIGHT = 56;

export const StyledContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
	padding: 2rem 2.4rem 5rem;
`;

export const Divider = styled.div`
	width: 100%;
	height: 1px;
	background-color: ${colors.GREY_DS.G6};
	margin-top: 2rem;
	margin-bottom: 1.2rem;
`;

export const Banner = styled.div<{ $imageUrl: string }>`
	width: 100%;
	position: relative;
	top: -${NAVBAR_HEIGHT}px;
	margin-bottom: -${NAVBAR_HEIGHT}px;
	display: flex;
	align-items: flex-end;
`;

export const BannerText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	padding: 1.2rem 2.4rem;
	color: ${colors.WHITE};
`;

export const BannerImage = styled(Banner)<{ $imageUrl: string }>`
	background-repeat: no-repeat;
	background-position: center;
	background-size: cover;
	background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
		url(${({ $imageUrl }) => $imageUrl});
`;

export const BannerBackground = styled(Banner)`
	background-color: ${colors.BRAND_COLORS.SLATE_BLACK};
`;
