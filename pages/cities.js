import React from 'react';
import CitiesPageDesktop from 'Containers/desktop/citiesPage'
import CitiesPageMobile from 'Containers/mobile/citiesPage'
import PlatformUtils from 'Utils/platformUtils';
import {fetchCities} from 'Thunks/city';

const CitiesPage = () => {
    return (
        PlatformUtils.isDesktop() ? <CitiesPageDesktop /> : <CitiesPageMobile />
    )
};

CitiesPage.getInitialProps = async ({store}) => {
    if( !PlatformUtils.isDesktop()) {
        await store.dispatch(fetchCities());
    }
    return {}
};

export default CitiesPage;