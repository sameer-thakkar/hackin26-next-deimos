import React from 'react';

import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import DownloadAppSection from 'Components/desktop/downloadAppSection';

import HelmetUtilities from 'Utils/helmetUtils';

import { strings } from 'Constants/strings';

const AppShowcasePage = (props: any) => <>
    <HelmetUtilities {...props.helmetFunctions} />
    {/* @ts-expect-error TS(2769): No overload matches this call. */}
    <DownloadAppSection isMid={true} />
    <div className='core-column-container'>
        <FeedSectionHeader title={strings.CT_HEADER} />
        <CityCardList />
    </div>
</>;

export default AppShowcasePage;
