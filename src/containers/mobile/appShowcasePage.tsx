import React from 'react';

import DownloadAppSection from 'Components/desktop/downloadAppSection';

import HelmetUtilities from 'Utils/helmetUtils';

const AppShowcasePage = ({ helmetFunctions }: any) => (
	<>
		<HelmetUtilities {...helmetFunctions} />
		<DownloadAppSection isMid={true} />
	</>
);

export default AppShowcasePage;
