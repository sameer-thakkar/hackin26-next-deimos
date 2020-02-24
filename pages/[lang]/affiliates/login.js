/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import AffiliatesLoginPage from 'Containers/common/affiliatesLogin';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import UrlUtils from 'Utils/urlUtils';

const getTitle = () => 'Affiliates | Headout';
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/affiliates/login`;

const AffiliatesLogin = () => {
    return (
        <React.Fragment>
            <HelmetUtilities
                title={getTitle()}
                canonicalUrl={getCanonicalUrl()}
            />
            <AffiliatesLoginPage  />
        </React.Fragment>
    )
};

export default AffiliatesLogin;