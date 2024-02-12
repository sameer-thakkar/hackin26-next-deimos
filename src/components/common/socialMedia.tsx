import * as React from 'react';
import styled from 'styled-components';

import tokens from '@headout/aer/src/tokens/index';

import {
	FbLogoFilledSvg,
	InstagramLogoFilledSvg,
	LinkedInLogoFilledSvg,
	PinterestLogoFilledSvg,
	XLogoFilledSvg,
	YoutubeLogoFilledSvg,
} from 'Assets/svg/social';

const Row = styled.ul<{
	isDarkBg: boolean;
}>`
	display: flex;
	justify-content: flex-start;
	gap: 0.3rem;
	align-items: center;
`;

const RowItem = styled.li<{
	isDarkBg: boolean;
}>`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;

	& > svg {
		fill: ${({ isDarkBg }) =>
			isDarkBg ? tokens.colors.GRAY.G8 : tokens.colors.GRAY.G3};
	}

	&:hover {
		svg {
			fill: ${({ isDarkBg }) =>
				isDarkBg
					? tokens.colors.BRAND_COLORS.WHITE
					: tokens.colors.BRAND_COLORS.PURPS};
		}
	}
`;

const SocialMedia = ({ isDarkBg = false }: { isDarkBg?: boolean }) => {
	const socialIcons = [
		<PinterestLogoFilledSvg key={'pinterest'} />,
		<LinkedInLogoFilledSvg key={'linkedin'} />,
		<YoutubeLogoFilledSvg key={'youtube'} />,
		<FbLogoFilledSvg key={'facebook'} />,
		<XLogoFilledSvg key={'twitter'} />,
		<InstagramLogoFilledSvg key={'instagram'} />,
	];

	return (
		<Row isDarkBg={isDarkBg}>
			{socialIcons.map(icon => {
				return (
					<RowItem key={icon.key} isDarkBg={isDarkBg}>
						{icon}
					</RowItem>
				);
			})}
		</Row>
	);
};

export default SocialMedia;
