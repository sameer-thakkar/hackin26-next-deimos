import React from 'react';

import { FbLogoSvg, InstagramLogoSvg, TwitterLogoSvg } from 'Assets/svg/social';

const SocialMedia = () => (
	<div className='social-media-links'>
		<a
			className='footer-tc-content icon-text'
			href='https://www.facebook.com/headoutapp'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Facebook'
		>
			<FbLogoSvg className='facebook-logo' />
		</a>
		<a
			className='footer-tc-content icon-text'
			href='https://twitter.com/headout'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Twitter'
		>
			<TwitterLogoSvg className='twitter-logo' />
		</a>
		<a
			className='footer-tc-content icon-text'
			href='https://www.instagram.com/headout'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Instagram'
		>
			<InstagramLogoSvg className='instagram-logo' />
		</a>
	</div>
);

export default SocialMedia;
