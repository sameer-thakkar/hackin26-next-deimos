import React, { useEffect, useState } from 'react';
import Image from 'next/image';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { useMediaQuery } from 'Hooks/useMediaQuery';

import { strings } from 'Constants/strings';

import { AudioGuideContainer } from './style';

const VoxBanner = ({ isMobileOverride }: { isMobileOverride?: boolean }) => {
	const isMobile = useMediaQuery('(max-width: 680px)');
	const [isMobileBanner] = useState(isMobileOverride || isMobile);
	const [height, setHeight] = useState(280);
	const WIDTH = 506;

	useEffect(() => {
		if (isMobileBanner) setHeight(420);
	}, [isMobileBanner]);

	return (
		<AudioGuideContainer>
			<div>
				<LH2>{strings.HAPPY_HEADOUTING}</LH2>
				<LP>{strings.WE_HOPE_YOU_ENJOY_EXPERIENCE}</LP>
			</div>
			<Image
				width={WIDTH}
				height={height}
				src={
					isMobileBanner
						? 'https://cdn-imgix-open.headout.com/audio-guide/mobile-banner.png'
						: `https://cdn-imgix-open.headout.com/audio-guide/desktop-banner.png`
				}
				alt='audioGuide-banner'
			/>
		</AudioGuideContainer>
	);
};

export default VoxBanner;
