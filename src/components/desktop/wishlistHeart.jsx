import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { connect } from 'react-redux';
import EmbedSvg from '../core/common/embedSVG';
import StateUtils from 'Utils/stateUtils';
import { requestWishlist } from 'Thunks/wishlist';

class WishlistHeartElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.heartSvg = require('../../../static/svg/heart-icon.svg');
	}

	onClick = e => {
		const { isWishlisted } = this.props; //eslint-disable-line
		e.stopPropagation();
		e.preventDefault();
		this.props.onRequestWishlist(isWishlisted);
	};

	render() {
		const { isWishlisted, strokeSymbolId } = this.props;
		return (
			<EmbedSvg
				className='heart-svg'
				path={this.heartSvg}
				symbolID={isWishlisted === true ? 'filled' : strokeSymbolId}
				onClick={this.onClick}
			/>
		);
	}
}

WishlistHeartElements.propTypes = {
	productId: PropTypes.number.isRequired,
	productName: PropTypes.string.isRequired,
	isLoggedIn: PropTypes.bool.isRequired,
	isWishlisted: PropTypes.bool.isRequired,
	strokeSymbolId: PropTypes.string.isRequired,
	onRequestWishlist: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const { productId } = ownProps;
	const product = StateUtils.getProduct(state, productId);
	const productCard = StateUtils.getProductCard(state, productId);
	const productName = product ? product.get('name') : productCard.get('name');
	const user = StateUtils.getUser(state);
	const { wishlistStore } = state;
	let isWishlisted = false;
	if (user) {
		const userId = user.get('customerId').toString();
		const userWishlistIds =
			wishlistStore.getIn(['byUserId', userId, 'ids']) || new List([]);
		const wishlistedProductIds = userWishlistIds.reduce((acc, wId) => {
			const productIds = wishlistStore.getIn([
				'byId',
				wId,
				'tourGroupIds',
			]);
			return acc.concat(productIds);
		}, new List([]));
		isWishlisted = wishlistedProductIds.contains(String(productId));
	}
	return {
		productId,
		productName,
		isLoggedIn: Boolean(user),
		isWishlisted,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onRequestWishlist(isWishlisted) {
		dispatch(requestWishlist(String(ownProps.productId), isWishlisted));
	},
});

const WishlistHeart = connect(
	mapStateToProps,
	mapDispatchToProps,
)(WishlistHeartElements);

WishlistHeart.propTypes = {
	productId: PropTypes.number.isRequired,
};

export default WishlistHeart;
