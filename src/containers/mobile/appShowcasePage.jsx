import React from 'react';
import DownloadSection from 'Components/mobile/downloadSection';
import HelmetUtilities from 'Utils/helmetUtils';

const AppShowcasePage = ({ helmetFunctions }) => (
	<>
		<HelmetUtilities {...helmetFunctions} />
		<DownloadSection />
	</>
);

export default AppShowcasePage;
