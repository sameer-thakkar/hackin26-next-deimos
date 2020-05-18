/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import HelpPageDesktop from 'Containers/desktop/helpPage';
import HelpPageMobile from 'Containers/mobile/helpPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import HelmetUtilities from 'Utils/helmetUtils';

const isNoIndex = () => false;

const HelpPage = () => {
	return (
		<>
			<HelmetUtilities isNoIndex={isNoIndex()} />
			{PlatformUtils.isDesktop() ? (
				<HelpPageDesktop />
			) : (
				<HelpPageMobile />
			)}
		</>
	);
};

export default HelpPage;
