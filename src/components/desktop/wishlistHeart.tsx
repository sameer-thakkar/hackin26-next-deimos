import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import { WishlistFlagSvg } from 'Assets/svg/feedPage';

import { getProduct, getProductCard, getUser } from 'Utils/stateUtils';

import { requestWishlist } from 'Thunks/wishlist';

type WishlistHeartElementsProps = {
	productId?: number;
	productName?: string;
	isWishlisted?: boolean;
	strokeSymbolId?: string;
	onRequestWishlist?: (...args: any[]) => any;
};

class WishlistHeartElements extends React.PureComponent<WishlistHeartElementsProps> {
	// @ts-expect-error TS(2370): A rest parameter must be of an array type.
	constructor(...args: WishlistHeartElementsProps) {
		// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
		super(...args);
	}

	onClick = (e: any) => {
		const { isWishlisted } = this.props; //eslint-disable-line
		e.stopPropagation();
		e.preventDefault();
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onRequestWishlist(isWishlisted);
	};

	render() {
		const { isWishlisted, strokeSymbolId } = this.props;
		return (
			<WishlistFlagSvg
				className={`wishlist-icon ${isWishlisted ? 'filled' : ''}`}
				path={(this as any).heartSvg}
				// @ts-ignore
				symbolID={strokeSymbolId}
				onClick={this.onClick}
			/>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { productId } = ownProps;
	const product = getProduct(state, productId);
	const productCard = getProductCard(state, productId);
	const productName = product ? product?.name : productCard?.name;
	const user = getUser(state);
	const { wishlistStore } = state;
	let isWishlisted = false;
	if (user) {
		const userId = user?.customerId.toString();
		const userWishlistIds = wishlistStore?.byUserId?.[userId]?.ids || [];
		const wishlistedProductIds = userWishlistIds.reduce(
			(acc: any, wId: any) => {
				const productIds = wishlistStore?.byId?.[wId]?.tourGroupIds;
				return acc.concat(productIds);
			},
			[],
		);
		isWishlisted = wishlistedProductIds.contains(String(productId));
	}
	return {
		productId,
		productName,
		isWishlisted,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onRequestWishlist(isWishlisted: any) {
		dispatch(requestWishlist(String(ownProps.productId), isWishlisted));
	},
});

const WishlistHeart = connect(
	mapStateToProps,
	mapDispatchToProps,
	// @ts-expect-error TS(2345): Argument of type 'typeof WishlistHeartElements' is... Remove this comment to see the full error message
)(WishlistHeartElements);

(WishlistHeart as any).propTypes = {
	productId: PropTypes.number,
};

export default WishlistHeart;
