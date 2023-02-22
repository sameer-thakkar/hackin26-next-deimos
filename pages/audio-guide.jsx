import React from 'react';
import { AudioGuideWrapper } from 'Containers/common/audioGuideWrapper';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import WhyHeadoutStripMobile from 'Components/mobile/whyHeadoutStrip';
import { useMediaQuery } from 'Hooks/useMediaQuery';
/* Utilities */
import { PAGE_TYPE } from 'Constants/constants';
/* Redux Store */
import { changePage } from 'Actions/page';

function AudioGuide() {
	const isMobile = useMediaQuery('(max-width: 680px)');

	return (
		<div>
			<AudioGuideWrapper />
			{isMobile ? <WhyHeadoutStripMobile /> : <WhyHeadoutStrip />}
		</div>
	);
}

AudioGuide.getInitialProps = async ({ store }) => {
	await store.dispatch(changePage(PAGE_TYPE.STUDENT_GRADUATE_DISCOUNT));
};

export default AudioGuide;
