import * as React from 'react';

import { Icon } from '@headout/eevee';
import FacebookFilled from '@headout/onix/web/ui/socials/fill/FacebookFilled';
import InstagramFilled from '@headout/onix/web/ui/socials/fill/InstagramFilled';
import LinkedinFilled from '@headout/onix/web/ui/socials/fill/LinkedinFilled';
import XFilled from '@headout/onix/web/ui/socials/fill/XFilled';
import YoutubeFilled from '@headout/onix/web/ui/socials/fill/YoutubeFilled';
import { css, cva, cx } from '@headout/pixie/css';
import type { SystemStyleObject } from '@headout/pixie/types';

import { SOCIAL_LINKS } from 'Constants/constants';

import LinkCTA from '../../components/common/linkCTA';

const styledSocialLinks = css({
	display: 'flex',
	justifyContent: 'flex-start',
	gap: '0.1875rem',
	alignItems: 'center',
});

const socialIcon = cva({
	base: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: 28,
		height: 28,
	},
	variants: {
		background: {
			light: {
				color: 'semantic.text.grey.3',
			},
			dark: {
				color: 'semantic.surface.light.grey.2',
			},
		},
	},
});

const SocialMedia = ({
	isDarkBg = false,
	currentCityCode,
	containerStylesOverride: containerStylesOverrideFromProps = {},
}: {
	isDarkBg?: boolean;
	currentCityCode?: string;
	containerStylesOverride?: SystemStyleObject;
}) => {
	const SOCIAL_DETAILS = [
		{
			href: SOCIAL_LINKS.LINKEDIN_URL,
			icon: <Icon svg={LinkedinFilled} key='linkedin' />,
			label: 'Headout LinkedIn',
		},
		{
			href:
				currentCityCode === 'DUBAI'
					? SOCIAL_LINKS.INSTAGRAM_HEADOUT_DUBAI_URL
					: SOCIAL_LINKS.INSTAGRAM_HEADOUT_URL,
			icon: <Icon svg={InstagramFilled} key={'instagram'} />,
			label: 'Headout Instagram',
		},
		{
			href: SOCIAL_LINKS.YOUTUBE_URL,
			icon: <Icon svg={YoutubeFilled} key={'youtube'} />,
			label: 'Headout Youtube',
		},
		{
			href: SOCIAL_LINKS.FB_URL,
			icon: <Icon svg={FacebookFilled} key={'facebook'} />,
			label: 'Headout Facebook',
		},
		{
			href: SOCIAL_LINKS.TWITTER_URL,
			icon: <Icon svg={XFilled} key={'twitter'} />,
			label: 'Headout X (formerly Twitter)',
		},
	];

	const containerStylesOverride = css(containerStylesOverrideFromProps);

	return (
		<ul className={cx(styledSocialLinks, containerStylesOverride)}>
			{SOCIAL_DETAILS.map(item => {
				return (
					<li
						key={item.icon.key}
						className={socialIcon({
							background: isDarkBg ? 'dark' : 'light',
						})}
					>
						<LinkCTA
							as='anchor'
							isExternalLink={true}
							href={item.href}
							text=''
							leadingIcon={item.icon}
							aria-label={item.label}
						/>
					</li>
				);
			})}
		</ul>
	);
};

export default SocialMedia;
