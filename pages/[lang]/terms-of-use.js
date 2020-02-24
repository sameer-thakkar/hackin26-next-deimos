/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import TermsOfUsePage from 'Containers/common/termsOfUsePage';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import UrlUtils from 'Utils/urlUtils';

const getTitle = () => 'Terms of Use';
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/terms-of-use`;

const TermsOfUseElements = () => {
    return (
        <React.Fragment>
            <HelmetUtilities
                title={getTitle()}
                canonicalUrl={getCanonicalUrl()}
            />
            <TermsOfUsePage  />
        </React.Fragment>
    )
};

export default TermsOfUseElements;