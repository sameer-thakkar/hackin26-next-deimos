import React from 'react';

import DownloadAppSection from 'Components/desktop/downloadAppSection';

import HelmetUtilities from 'Utils/helmetUtils';

const AppShowcasePage = ({
    helmetFunctions
}: any) => (
	<>
		<HelmetUtilities {...helmetFunctions} />
{/* @ts-expect-error TS(2769): No overload matches this call. */}
		<DownloadAppSection isMid={true} />
	</>
);

export default AppShowcasePage;
