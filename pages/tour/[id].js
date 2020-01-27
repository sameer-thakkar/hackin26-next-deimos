import React from 'react';
import ProductPageDesktop from 'Containers/desktop/productPage'
// import ProductPageMobile from 'Containers/mobile/productPage'
import ProductPageBase, {
    connectProductPage,
    serverFunctions,
} from 'Containers/common/productPage';
import PlatformUtils from "../../deimos/src/utils/platformUtils";

class ProductPageElements extends ProductPageBase {

    componentDidMount() {
        super.componentDidMount();
    }

    componentDidUpdate(prevProps, prevState) {
        super.componentDidUpdate(prevProps, prevState);
    }

    render() {
        return(
            PlatformUtils.isDesktop() ? <ProductPageDesktop {...this.props}/>
                // : <ProductPageMobile {...this.props}/>
            : <ProductPageDesktop {...this.props}/>
        )
    }
}

// const asDesktopProductPage = asDesktopServerPage(serverFunctions);
// const makeDesktopProductPage = comp =>
//     asDesktopProductPage(connectProductPage(comp));

const ProductPage = connectProductPage(ProductPageElements);

export default ProductPage;
