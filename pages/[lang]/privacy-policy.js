/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import PrivacyPolicy from 'Containers/common/privacyPolicyPage';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import {getBaseUrl} from 'Utils/urlUtils';

const getTitle = () => 'Privacy Policy';
const getCanonicalUrl = () => `${getBaseUrl()}/privacy-policy`;

const PrivacyPolicyElements = () => {
    return (
        <React.Fragment>
            <HelmetUtilities
                title={getTitle()}
                canonicalUrl={getCanonicalUrl()}
            />
            <PrivacyPolicy  />
        </React.Fragment>
    )
};

export default PrivacyPolicyElements;