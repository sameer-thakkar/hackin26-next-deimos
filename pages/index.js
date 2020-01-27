import React from 'react';
import NonCitiesFeedPage from 'Containers/desktop/nonCitiesFeedPage'
import CitiesPage from 'Containers/mobile/citiesPage'
import PlatformUtils from 'Utils/platformUtils';

const HomePage = () => {
    return (
        PlatformUtils.isDesktop() ? <NonCitiesFeedPage /> : <CitiesPage />
    )
};

export default HomePage;