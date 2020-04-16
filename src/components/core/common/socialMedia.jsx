import React from 'react';
import EmbedSVG from 'Components/core/common/embedSVG';
import SocialSvg from 'Static/svg/social.svg';

const SocialMedia = () => (
	<div className='social-media-links'>
		<a
			className='footer-tc-content icon-text'
			href='https://www.facebook.com/headoutapp'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Facebook'
		>
			<EmbedSVG
				className='facebook-logo'
				path={SocialSvg}
				symbolID='fb-logo'
			/>
		</a>
		<a
			className='footer-tc-content icon-text'
			href='https://twitter.com/headout'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Twitter'
		>
			<EmbedSVG
				className='twitter-logo'
				path={SocialSvg}
				symbolID='twitter-logo'
			/>
		</a>
		<a
			className='footer-tc-content icon-text'
			href='https://instagram.com/headoutApp'
			rel='noopener noreferrer'
			target='_blank'
			title='Headout - Instagram'
		>
			<EmbedSVG
				className='instagram-logo'
				path={SocialSvg}
				symbolID='instagram-logo'
			/>
		</a>
	</div>
);

export default SocialMedia;
