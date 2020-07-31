import React from 'react';
import DownloadSection from 'Components/desktop/downloadSection';
import CityCardList from 'Components/common/cityCardListV2';
import HelmetUtilities from 'Utils/helmetUtils';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import { strings } from 'Constants/strings';

const AppShowcasePage = (props) => (
	<>
		<HelmetUtilities {...props.helmetFunctions} />
		<DownloadSection />
		<div className='core-column-container'>
			<div className='core-content-section-separator' />
			<FeedSectionHeader title={strings.CT_HEADER} />
			<CityCardList />
		</div>
	</>
);

export default AppShowcasePage;
