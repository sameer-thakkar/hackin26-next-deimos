
import React from 'react';

import MicroauthPageDesktop from 'Containers/desktop/microauthScreen';
import MicroauthPageMobile from 'Containers/mobile/microauthScreen';

import PlatformUtils from 'Utils/platformUtils';

const MicroauthPage = () =>
	PlatformUtils.isDesktop() ? (
		<MicroauthPageDesktop />
	) : (
		<MicroauthPageMobile />
	);

export default MicroauthPage;
