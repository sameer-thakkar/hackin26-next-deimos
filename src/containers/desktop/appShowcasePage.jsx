import React from 'react';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import CityCardList from 'Components/common/cityCardListV2';
import HelmetUtilities from 'Utils/helmetUtils';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import { strings } from 'Constants/strings';

const AppShowcasePage = props => (
	<>
		<HelmetUtilities {...props.helmetFunctions} />
		<DownloadAppSection isMid={true} />
		<div className='core-column-container'>
			<FeedSectionHeader title={strings.CT_HEADER} />
			<CityCardList />
		</div>
	</>
);

export default AppShowcasePage;
