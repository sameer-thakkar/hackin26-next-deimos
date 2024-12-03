import React from 'react';
import { useSelector } from 'react-redux';

import DownloadAppSection from 'Components/desktop/downloadAppSection';

import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

const AppShowcasePage = ({ helmetFunctions }: any) => {
	const languageCode = useSelector(state => getCurrentLanguageCode(state));

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<DownloadAppSection isMid={true} languageCode={languageCode} />
		</>
	);
};

export default AppShowcasePage;
