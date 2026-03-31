import React, { useEffect, useRef } from 'react';

import { Box, Button, Text } from '@headout/eevee';

import Image from 'Components/common/image';

import PlatformUtils from 'Utils/platformUtils';

import {
	NOT_FOUND_CTA_TEXT,
	NOT_FOUND_HERO_BG_DWEB,
	NOT_FOUND_HERO_BG_MWEB,
	NOT_FOUND_PAGE_SUBTITLE,
	PORTAL_FRAME_URLS,
} from './constants';
import {
	contentStackStyles,
	errorDigitStyles,
	fourOFourRowStyles,
	heroBgImageStyles,
	heroContentStyles,
	heroSectionStyles,
	heroSubtitleStyles,
	portalFrameImageStyles,
	portalFrameStyles,
	portalWrapperStyles,
} from './styles';

const NotFoundHero = () => {
	const isDesktop = PlatformUtils.isDesktop();
	const heroRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const correct = () => {
			const el = heroRef.current;
			if (!el) return;
			el.style.marginTop = '';
			el.style.height = '';
			const top = el.getBoundingClientRect().top;
			if (top > 0) {
				el.style.marginTop = `-${top}px`;
				el.style.height = `${el.offsetHeight + top}px`;
			}
		};
		correct();
		const raf = requestAnimationFrame(correct);
		return () => cancelAnimationFrame(raf);
	}, []);

	return (
		<Box as='section' ref={heroRef as any} className={heroSectionStyles}>
			<Image
				className={heroBgImageStyles}
				src={
					isDesktop ? NOT_FOUND_HERO_BG_DWEB : NOT_FOUND_HERO_BG_MWEB
				}
				alt=''
				useImg
			/>
			<Box className={heroContentStyles}>
				<Box className={contentStackStyles}>
					<Box className={fourOFourRowStyles}>
						<Text
							className={errorDigitStyles}
							style={{
								backgroundClip: 'text',
								WebkitBackgroundClip: 'text',
							}}
						>
							4
						</Text>
						<Box className={portalWrapperStyles}>
							{PORTAL_FRAME_URLS.map((src, i) => (
								<Box
									key={src}
									className={portalFrameStyles}
									style={{ animationDelay: `${i}s` }}
								>
									<Image
										src={src}
										alt=''
										useImg
										className={portalFrameImageStyles}
									/>
								</Box>
							))}
						</Box>
						<Text
							className={errorDigitStyles}
							style={{
								backgroundClip: 'text',
								WebkitBackgroundClip: 'text',
							}}
						>
							4
						</Text>
					</Box>
					<Text className={heroSubtitleStyles} align='center'>
						{NOT_FOUND_PAGE_SUBTITLE}
					</Text>
					<Button
						as='anchor'
						href='https://www.headout.com'
						size={isDesktop ? 'large' : 'medium'}
						variant='primary'
						btnType='black'
						state='default'
						primaryText={NOT_FOUND_CTA_TEXT}
						width='fit-content'
					/>
				</Box>
			</Box>
		</Box>
	);
};

export default NotFoundHero;
