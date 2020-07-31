/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import ConfirmationPageDesktop from 'Containers/desktop/confirmationScreen';
import ConfirmationPageMobile from 'Containers/mobile/confirmationScreen';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

const ConfirmationPage = () =>
	PlatformUtils.isDesktop() ? (
		<ConfirmationPageDesktop />
	) : (
		<ConfirmationPageMobile />
	);

export default ConfirmationPage;
