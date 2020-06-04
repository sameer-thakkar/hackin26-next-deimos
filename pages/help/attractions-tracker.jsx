/* Node Dependencies */
import React from 'react';
import PlatformUtils from 'Utils/platformUtils';
/* Components/Containers */
import AttractionTracker from 'Components/common/attractionTrackerPage';

const AttractionTrackerPage = () => {
	const isMobile = !PlatformUtils.isDesktop();
	return (
		<>
			<AttractionTracker isMobile={isMobile} />
		</>
	);
};

export default AttractionTrackerPage;
