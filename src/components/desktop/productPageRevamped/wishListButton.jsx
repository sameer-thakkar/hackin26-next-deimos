import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { connect } from 'react-redux';
import Conditional from 'Components/common/conditional';
import { getProduct, getProductCard, getUser } from 'Utils/stateUtils';
import { requestWishlist } from 'Thunks/wishlist';
import { WishListFlagSvgNew as WishListFlagSvg } from 'Assets/svg/feedPage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { strings } from 'Constants/strings';

const WishListButtonWrapper = styled.div`
	align-self: baseline;
	margin-top: 1.3rem;
	margin-left: auto;
	display: flex;
	align-items: center;
	cursor: pointer;
`;

const FlagSvg = styled(WishListFlagSvg)`
	display: inline-block;
	vertical-align: middle;
	transition: all 0.4s ease;
	:hover {
		transform: scale(1.1);
	}
	${props => props.isFilled && `fill: ${colors.CANDY_PINK};`}
`;

const SaveText = styled.div`
	margin-left: 0.5rem;
	font-size: 1.4em;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	color: ${colors.GREY['66']};
`;

class WishListButtonElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
	}

	onClick = e => {
		const { isWishlisted } = this.props; //eslint-disable-line
		e.stopPropagation();
		e.preventDefault();
		this.props.onRequestWishlist(isWishlisted);
	};

	render() {
		const { isWishlisted, showSaveText, strokeColor } = this.props;
		return (
			<WishListButtonWrapper
				className='wishlist-icon'
				onClick={this.onClick}
			>
				<FlagSvg
					isFilled={isWishlisted}
					path={this.heartSvg}
					strokeColor={strokeColor}
				/>
				<Conditional if={showSaveText}>
					<SaveText>
						{isWishlisted
							? strings.WISHLIST_BTN_SAVED
							: strings.WISHLIST_BTN_SAVE}
					</SaveText>
				</Conditional>
			</WishListButtonWrapper>
		);
	}
}

WishListButtonElements.propTypes = {
	productId: PropTypes.number.isRequired,
	productName: PropTypes.string.isRequired,
	isWishlisted: PropTypes.bool.isRequired,
	strokeColor: PropTypes.string,
	showSaveText: PropTypes.bool.isRequired,
	onRequestWishlist: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const { productId } = ownProps;
	const product = getProduct(state, productId);
	const productCard = getProductCard(state, productId);
	const productName = product ? product.get('name') : productCard.get('name');
	const user = getUser(state);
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
		isWishlisted,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onRequestWishlist(isWishlisted) {
		dispatch(requestWishlist(String(ownProps.productId), isWishlisted));
	},
});

const WishlistButton = connect(
	mapStateToProps,
	mapDispatchToProps,
)(WishListButtonElements);

WishlistButton.propTypes = {
	productId: PropTypes.number.isRequired,
};

export default WishlistButton;
