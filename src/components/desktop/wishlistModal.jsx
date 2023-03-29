import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import { CloseSvg } from 'Assets/svg/productCard';

import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { getUser } from 'Utils/stateUtils';

import {
	addProductsToWishlist,
	createAndAddToWishlist,
	createWishlist,
	removeProductsFromWishlist,
} from 'Thunks/wishlist';
import { addPendingWishlistProduct, hideWishlistModal } from 'Actions/wishlist';

import { strings } from 'Constants/strings';

import LoginWrapper from '../common/loginWrapper';
import Modal from '../common/modal';
import { notify } from '../common/notify';

class WishlistModalElements extends React.Component {
	state = {
		titleInputText: '',
	};

	componentDidUpdate() {
		this.onHandlePendingProduct();
	}

	onHandleWishlist = (wishlistId, wishlist) => {
		const {
			productCard,
			onAddProductsToWishlist,
			onRemoveProductsFromWishlist,
		} = this.props;
		const { id: tourGroupId } = productCard;
		const { tourGroupIds } = wishlist;
		const isWishlisted =
			tourGroupIds.indexOf(tourGroupId.toString()) !== -1;
		if (isWishlisted) {
			onRemoveProductsFromWishlist(wishlistId, [tourGroupId]);
		} else {
			onAddProductsToWishlist(wishlistId, [tourGroupId]);
		}
	};

	onHandlePendingProduct = () => {
		const {
			userId,
			pendingProductId,
			wishlistIds,
			wishlists,
			onClose,
			wishlistStore,
		} = this.props;

		if (!pendingProductId || !userId) {
			return;
		}

		const { isAdding, isRemoving } = wishlistStore?.status || {};
		if (wishlistIds.length === 1 && !isAdding && !isRemoving) {
			const wishlistId = wishlistIds?.[0];
			const wishlist = wishlists?.[wishlistId];
			this.onHandleWishlist(wishlistId, wishlist);
			onClose();
		}
	};

	getDescriptionCopy = () => {
		const { isAnyWishlisted, userId } = this.props;
		switch (true) {
			case !userId:
				return strings.DPWL_LOVE_THIS;
			case isAnyWishlisted:
				return strings.DPWL_DESCRIPTION;
			default:
				return strings.DPWL_PERSONALISE;
		}
	};

	render() {
		const {
			open,
			userId,
			productCard,
			onClose,
			onAddPendingWishlistProduct,
		} = this.props;

		if (!productCard || userId) {
			return null;
		}

		const { id: productId, imageUrl } = productCard;
		let srcImageUrl = imageUrl;
		// it could be from the product map where the model is different
		if (!imageUrl) {
			srcImageUrl = productCard?.imageUploads?.[0]?.url;
		}
		const computedImageSrc = getImgixImageUrlFixed({
			url: srcImageUrl,
			width: 290,
			height: 440,
		});

		return (
			<Modal
				open={open}
				containerClassName='wishlist-modal-container'
				contentClassName='wishlist-modal-content'
				onRequestClose={e => {
					onClose(e);
				}}
			>
				<div
					className='image-container'
					style={{ backgroundImage: `url(${computedImageSrc})` }}
				/>
				<div className='wishlist-container'>
					<p className='block core-text core-text-header wishlist-header-text'>
						{strings.ADD_TO_WISHLIST}
					</p>
					<hr className='core-section-divider section-divider' />
					<p className='block core-text wishlist-text'>
						{this.getDescriptionCopy()}
					</p>
					<div className='title-container'>
						<div className='login-button-container'>
							<LoginWrapper
								onClick={() => {
									onAddPendingWishlistProduct(productId);
								}}
							/>
						</div>
					</div>
				</div>
				<CloseSvg
					className='modal-close'
					onClick={e => {
						onClose(e);
					}}
				/>
			</Modal>
		);
	}
}

WishlistModalElements.propTypes = {
	open: PropTypes.bool,
	userId: PropTypes.string,
	productCard: PropTypes.object,
	wishlists: PropTypes.object,
	wishlistIds: PropTypes.object,
	pendingProductId: PropTypes.string,
	onClose: PropTypes.func,
	onRemoveProductsFromWishlist: PropTypes.func,
	onAddPendingWishlistProduct: PropTypes.func,
	onAddProductsToWishlist: PropTypes.func,
	onCreateWishlist: PropTypes.func,
	onCreateAndAddToWishlist: PropTypes.func,
	isAnyWishlisted: PropTypes.bool,
	wishlistStore: PropTypes.object,
};

const mapStateToProps = state => {
	const { wishlistStore, productStore } = state;
	const productCards = productStore?.byCardId;
	const open = wishlistStore?.forModal?.open;
	let userId;
	let productCard;
	let wishlists = {};
	let wishlistIds = [];
	let isAnyWishlisted = false;
	const user = getUser(state);
	if (user) {
		userId = user?.customerId.toString();
		wishlistIds = wishlistStore?.byUserId?.[userId]?.ids || [];
		wishlists = wishlistIds.reduce((acc, wId) => {
			const w = wishlistStore?.byId?.[wId];
			return {
				...acc,
				[wId]: w,
			};
		}, {});
	}
	const { targetProductId, pendingProductId } = wishlistStore?.forModal || {};
	if (targetProductId) {
		productCard =
			productCards?.[targetProductId.toString()] ||
			productStore?.byId?.[targetProductId.toString()];
		const productIds = wishlistIds.reduce(
			(acc, wId) => acc.concat(wishlists?.[wId]?.tourGroupIds),
			[],
		);
		isAnyWishlisted = productIds.indexOf(targetProductId.toString()) !== -1;
	}

	return {
		open,
		userId,
		productCard,
		wishlists,
		wishlistIds,
		pendingProductId,
		isAnyWishlisted,
		wishlistStore,
	};
};

const mapDispatchToProps = dispatch => ({
	onClose() {
		dispatch(hideWishlistModal());
	},
	onAddPendingWishlistProduct(productId) {
		dispatch(addPendingWishlistProduct({ productId }));
	},
	onCreateWishlist(userId, title) {
		return dispatch(createWishlist(userId, title)).then(json => {
			notify.show(strings.WISHLIST_TOAST_NEW_LIST, 'success', 2000);
			return json;
		});
	},
	onCreateAndAddToWishlist(userId, title, productId) {
		return dispatch(
			createAndAddToWishlist(userId, title, [productId]),
		).then(json => {
			notify.show(strings.WISHLIST_TOAST_ADDED_TO_LIST, 'success', 2000);
			return json;
		});
	},
	onRemoveProductsFromWishlist(wishlistId, productIds) {
		return dispatch(
			removeProductsFromWishlist(wishlistId, productIds),
		).then(json => {
			notify.show(
				strings.WISHLIST_TOAST_REMOVED_FROM_LIST,
				'success',
				2000,
			);
			return json;
		});
	},
	onAddProductsToWishlist(wishlistId, productIds) {
		return dispatch(addProductsToWishlist(wishlistId, productIds)).then(
			json => {
				notify.show(
					strings.WISHLIST_TOAST_ADDED_TO_LIST,
					'success',
					2000,
				);
				return json;
			},
		);
	},
});

const WishlistModal = connect(
	mapStateToProps,
	mapDispatchToProps,
)(WishlistModalElements);

export default WishlistModal;
