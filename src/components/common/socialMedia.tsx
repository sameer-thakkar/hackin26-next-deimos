import React from 'react';
import styled from 'styled-components';

import { FbLogoSvg, InstagramLogoSvg, TwitterLogoSvg } from 'Assets/svg/social';

import colors from 'Static/typography/colors';

const SocialMediaList = styled.ul`
	display: flex;
`;

const SocialMediaItem = styled.li<{
	isDarkBg: boolean;
}>`
	svg {
		fill: ${({ isDarkBg }) =>
			isDarkBg ? colors.GREY_DS.G8 : colors.CHARCOAL};
		height: 1.25em;
		width: 1.25em;
		margin: 0;
	}

	margin-right: 1.5em;
	margin-left: 0;

	@media screen and (min-width: 700px) {
		margin-right: 0;
		margin-left: 1.6em;
	}

	&:focus-within {
		outline: 0.2rem solid ${colors.BRAND_COLORS.PURPS};
		outline-offset: 0.2rem;
		border-radius: 0.4rem;

		& > a:focus-visible {
			box-shadow: none;
		}
	}
`;

const socialMediaLinks = [
	{
		title: 'Facebook',
		logo: (
			<FbLogoSvg
				className='facebook-logo'
				role='img'
				aria-label='Navigate to Headout on Facebook'
				focusable='false'
			/>
		),
		href: 'https://www.facebook.com/headoutapp',
	},
	{
		title: 'Twitter',
		logo: (
			<TwitterLogoSvg
				className='twitter-logo'
				role='img'
				aria-label='Navigate to Headout on Twitter'
				focusable='false'
			/>
		),
		href: 'https://twitter.com/headout',
		label: "Navigate to Headout's Twitter",
	},
	{
		title: 'Instagram',
		logo: (
			<InstagramLogoSvg
				className='instagram-logo'
				role='img'
				aria-label='Navigate to Headout on Instagram'
				focusable='false'
			/>
		),
		href: 'https://www.instagram.com/headout',
		label: "Navigate to Headout's Instagram",
	},
];

const SocialMedia = ({ isDarkBg = false }: { isDarkBg?: boolean }) => (
	<SocialMediaList>
		{socialMediaLinks.map((social, index) => (
			<SocialMediaItem isDarkBg={isDarkBg} key={index}>
				<a
					href={social.href}
					rel='noopener noreferrer'
					target='_blank'
					title={`Headout - ${social.title}`}
				>
					{social.logo}
				</a>
			</SocialMediaItem>
		))}
	</SocialMediaList>
);

export default SocialMedia;
