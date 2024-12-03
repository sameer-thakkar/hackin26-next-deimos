import React from 'react';
import { useSelector } from 'react-redux';

import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

import HelmetUtilities from 'Utils/helmetUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

const AppShowcasePage = (props: any) => {
	const languageCode = useSelector(state => getCurrentLanguageCode(state));

	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<DownloadAppSection isMid={true} languageCode={languageCode} />
			<div className='core-column-container'>
				<FeedSectionHeader title={strings.CT_HEADER} />
				<CityCardList />
			</div>
		</>
	);
};

export default AppShowcasePage;
