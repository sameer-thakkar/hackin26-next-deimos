import React from 'react';
import Image from 'next/image';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { useMediaQuery } from 'Hooks/useMediaQuery';

import { strings } from 'Constants/strings';

import { AudioGuideHeader } from './style';

const VoxHeader = () => {
	const isDesktop = useMediaQuery('(min-width: 680px)');

	return (
		<AudioGuideHeader>
			<LH2>{strings.HOW_TO_ACCESS_AUDIO_GUIDE}</LH2>
			<LP className='subheading'>{strings.FOLLOW_INSTRUCTIONS}</LP>
			<Image
				src={`https://cdn-imgix.headout.com/assets/images/audio-guide/${
					isDesktop ? '' : 'mweb-'
				}banner.png`}
				width={isDesktop ? 640 : 420}
				height={isDesktop ? 280 : 140}
				alt='test'
			/>
		</AudioGuideHeader>
	);
};

export default VoxHeader;
