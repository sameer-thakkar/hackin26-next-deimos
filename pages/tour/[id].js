/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import ProductPageDesktop from 'Containers/desktop/productPage'
import ProductPageMobile from 'Containers/mobile/productPage'
import ProductPageBase, {
    connectProductPage,
} from 'Containers/common/productPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';

/* Redux Store/Thunks */
import {changePage} from 'Actions/page';
import {resetBookingStore} from 'Actions/booking';
import {fetchProduct} from 'Thunks/product';
import {fetchSimilarProducts} from 'Thunks/similarProducts';
import {fetchSlots} from 'Thunks/slots';
import {fetchReviewsByTgid, FILTER_TYPE as REVIEW_FILTER_TYPE} from 'Thunks/review';
import {fetchCities} from 'Thunks/city';

/* Constants */
import {PAGE_TYPES} from 'Constants/constants';

class ProductPageElements extends ProductPageBase {

    componentDidMount() {
        super.componentDidMount();
    }

    componentDidUpdate(prevProps, prevState) {
        super.componentDidUpdate(prevProps, prevState);
    }

    render() {
        return (
            PlatformUtils.isDesktop() ? <ProductPageDesktop {...this.props}/> : <ProductPageMobile {...this.props}/>
        )
    }
}

ProductPageElements.getInitialProps = async ({store, query, req}) => {
    const {id, lang} = query;
    // HACK
    if(id !== '<anonymous>') {
        await store.dispatch(changePage(PAGE_TYPES.PRODUCT));
        await store.dispatch(resetBookingStore({id}));
        await store.dispatch(fetchProduct({id, lang, req}));
        await store.dispatch(
            fetchSimilarProducts({id, lang, req}),
        );
        await store.dispatch(fetchSlots({id, forDays: 10}));
        // TODO: Implement pagination in mobile and get rid of limit.
        // TODO: Implement async fetch of reviews in mobile and get rid of this call itself.
        await store.dispatch(fetchReviewsByTgid({tgId: id, limit: 10}));
        await store.dispatch(
            fetchReviewsByTgid({
                tgId: id,
                filterType: REVIEW_FILTER_TYPE.TOP,
            }),
        );
        await store.dispatch(fetchCities());
    }
    return {
        id,
        lang: lang || 'en',
        query
    }
};

const ProductPage = connectProductPage(ProductPageElements);

export default ProductPage;
