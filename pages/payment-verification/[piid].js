/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import MicroauthPageDesktop from 'Containers/desktop/microauthScreen';
import MicroauthPageMobile from 'Containers/mobile/microauthScreen';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

const MicroauthPage = () =>
	PlatformUtils.isDesktop() ? (
		<MicroauthPageDesktop />
	) : (
		<MicroauthPageMobile />
	);

export default MicroauthPage;
