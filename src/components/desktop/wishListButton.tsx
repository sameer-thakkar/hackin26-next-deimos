import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { WishListFlagSvgNew as WishListFlagSvg } from 'Assets/svg/feedPage';

import { getProduct, getProductCard, getUser } from 'Utils/stateUtils';

import { requestWishlist } from 'Thunks/wishlist';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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
	${props => (props as any).isFilled && `fill: ${colors.CANDY_PINK};`}
`;

const SaveText = styled.div`
	margin-left: 0.5rem;
	font-size: 1.4em;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	color: ${colors.GREY['66']};
`;

type WishListButtonElementsProps = {
	productId?: number;
	productName?: string;
	isWishlisted?: boolean;
	strokeColor?: string;
	showSaveText?: boolean;
	onRequestWishlist?: (...args: any[]) => any;
};

class WishListButtonElements extends React.PureComponent<WishListButtonElementsProps> {
	// @ts-expect-error TS(2370): A rest parameter must be of an array type.
	constructor(...args: WishListButtonElementsProps) {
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
		const { isWishlisted, showSaveText, strokeColor } = this.props;
		return (
			<WishListButtonWrapper
				className='wishlist-icon'
				onClick={this.onClick}
			>
				<FlagSvg
					isFilled={isWishlisted}
					path={(this as any).heartSvg}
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

const WishlistButton = connect(
	mapStateToProps,
	mapDispatchToProps,
	// @ts-expect-error TS(2345): Argument of type 'typeof WishListButtonElements' i... Remove this comment to see the full error message
)(WishListButtonElements);

(WishlistButton as any).propTypes = {
	productId: PropTypes.number,
};

export default WishlistButton;
