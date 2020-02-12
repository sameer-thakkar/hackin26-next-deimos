/* Node Dependencies */
import React from 'react';

/* Components/Containers */
// import CollectionsPageDesktop from 'Containers/desktop/collectionsPage';
// import CollectionsPageMobile from 'Containers/mobile/collectionsPage';
// import {serverFunctions} from 'Containers/common/collectionsPage';
//
//
// /* Constants */
// import { PAGE_TYPES} from 'Constants/constants';
//
// /* Utilities */
// import PlatformUtils from 'Utils/platformUtils';
// import UrlUtils from 'Utils/urlUtils';
// import Gen from 'Utils/gen';
//
// /* Redux Store/Thunks */
// import {fetchCities} from 'Thunks/city';
// import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
// import {changePage} from 'Actions/page';
// import {changeCity} from 'Actions/city';
//
// const CollectionsPageElements = (props) => {
//     return (
//         PlatformUtils.isDesktop() ? <CollectionsPageDesktop {...props} /> : <CollectionsPageMobile {...props} />
//     )
// };
//
// CollectionsPageElements.getInitialProps = async ({store, query, req}) => {
//     const {city, lang = 'en'} = query;
//     const {isNoIndex, getTitle, getCanonicalUrl, getMetaTags, getMetaDescription} = serverFunctions;
//     const currentUrl = req ? UrlUtils.getCurrentUrl(req) : window.location.href;
//     const currentCityCode = Gen.getSanitizedCityName(city);
//     await store.dispatch(changePage(PAGE_TYPES.COLLECTIONS));
//     await store.dispatch(fetchCities());
//     await store.dispatch(changeCity({ cityCode: currentCityCode }));
//     await store.dispatch(
//         fetchCategoriesByCityCodeWithDepth({
//             cityCode: currentCityCode,
//             depth: 3,
//             lang,
//         }),
//     );
//
//     return {
//         params: query,
//         helmetFunctions: {
//             title: getTitle({store}),
//             canonicalUrl: getCanonicalUrl({params: query}),
//             metaDescription: getMetaDescription({store}),
//             // metaTags: getMetaTags({params:query}), FIX ME
//             isNoIndex: isNoIndex(),
//             currentUrl
//         }
//     }
// };
//
// export default CollectionsPageElements;

export default () => {
    return (
        <div>
            HEY TOUR PAGE
        </div>
    )
}