import React from 'react';

import { AudioGuideWrapper } from 'Containers/common/audioGuideWrapper';

import Conditional from 'Components/common/conditional';
import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { useMediaQuery } from 'Hooks/useMediaQuery';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const AudioGuide = () => {
	const isMobile = useMediaQuery('(max-width: 768px)');

	return (
		<>
			<AudioGuideWrapper />
			<Conditional if={isMobile}>
				<WhyHeadoutStripMobile />
			</Conditional>
		</>
	);
};

AudioGuide.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT));
	return {};
};

export default AudioGuide;
