import React from 'react';
import Footer from './footer';
import Header from './header';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import { emptyPageLoader } from 'Components/core/common/pageLoader';

function HeaderFooter() {
    return (
        <React.Fragment>
            <Header />
            <Footer />
        </React.Fragment>
    );
}
const defferedHeaderFooter = loaderUntilDeferred(HeaderFooter, emptyPageLoader);

export default defferedHeaderFooter;
