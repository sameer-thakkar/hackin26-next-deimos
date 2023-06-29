import React from 'react';

import { AudioGuideWrapper } from 'Containers/common/audioGuideWrapper';

import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';

import { useMediaQuery } from 'Hooks/useMediaQuery';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

function AudioGuide() {
	const isMobile = useMediaQuery('(max-width: 680px)');

	return (
		<div>
			<AudioGuideWrapper />
			{isMobile ? <WhyHeadoutStripMobile /> : <WhyHeadoutStrip />}
		</div>
	);
}

AudioGuide.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT));
	return {};
};

export default AudioGuide;
