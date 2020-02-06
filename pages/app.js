import React from 'react';
import AppShowCaseDesktop from 'Containers/desktop/appShowcasePage'
import AppShowCaseMobile from 'Containers/mobile/appShowcasePage'
import PlatformUtils from 'Utils/platformUtils';
import {fetchCities} from 'Thunks/city';
import {PAGE_TYPES} from 'Constants/constants';
import {changePage} from "../deimos/src/actions/page";

const AppShowCasePage = () => {
    return (
        PlatformUtils.isDesktop() ? <AppShowCaseDesktop /> : <AppShowCaseMobile />
    )
};

AppShowCasePage.getInitialProps = async ({store}) => {
    await store.dispatch(changePage(PAGE_TYPES.APP_SHOWCASE));
    if( PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
    }
    return {}
};

export default AppShowCasePage;