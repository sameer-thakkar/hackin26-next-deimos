import React, { MouseEventHandler } from 'react';
import { connect } from 'react-redux';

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

type WishlistModalElementsProps = {
	open?: boolean;
	userId?: string;
	productCard?: any;
	wishlists?: any;
	wishlistIds?: any;
	pendingProductId?: string;
	onClose?: (...args: any[]) => any;
	onRemoveProductsFromWishlist?: (...args: any[]) => any;
	onAddPendingWishlistProduct?: (...args: any[]) => any;
	onAddProductsToWishlist?: (...args: any[]) => any;
	onCreateWishlist?: (...args: any[]) => any;
	onCreateAndAddToWishlist?: (...args: any[]) => any;
	isAnyWishlisted?: boolean;
	wishlistStore?: any;
};

class WishlistModalElements extends React.Component<WishlistModalElementsProps> {
	state = {
		titleInputText: '',
	};

	componentDidUpdate() {
		this.onHandlePendingProduct();
	}

	onHandleWishlist = (wishlistId: any, wishlist: any) => {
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onRemoveProductsFromWishlist(wishlistId, [tourGroupId]);
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
								// @ts-expect-error TS(2322): Type '{ onClick: () => void; }' is not assignable ... Remove this comment to see the full error message
								onClick={() => {
									// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
									onAddPendingWishlistProduct(productId);
								}}
							/>
						</div>
					</div>
				</div>
				<CloseSvg
					className='modal-close'
					onClick={(e: MouseEventHandler) => {
						onClose && onClose(e);
					}}
				/>
			</Modal>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { wishlistStore, productStore } = state;
	const productCards = productStore?.byCardId;
	const open = wishlistStore?.forModal?.open;
	let userId;
	let productCard;
	let wishlists: any = {};
	let wishlistIds = [];
	let isAnyWishlisted = false;
	const user = getUser(state);
	if (user) {
		userId = user?.customerId.toString();
		wishlistIds = wishlistStore?.byUserId?.[userId]?.ids || [];
		wishlists = wishlistIds.reduce((acc: any, wId: any) => {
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
			(acc: any, wId: any) => acc.concat(wishlists?.[wId]?.tourGroupIds),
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

const mapDispatchToProps = (dispatch: any) => ({
	onClose() {
		dispatch(hideWishlistModal());
	},
	onAddPendingWishlistProduct(productId: any) {
		dispatch(addPendingWishlistProduct({ productId }));
	},
	onCreateWishlist(userId: any, title: any) {
		return dispatch(createWishlist(userId, title)).then((json: any) => {
			notify.show(strings.WISHLIST_TOAST_NEW_LIST, 'success', 2000);
			return json;
		});
	},
	// @ts-expect-error TS(7006): Parameter 'userId' implicitly has an 'any' type.
	onCreateAndAddToWishlist(userId, title, productId) {
		return dispatch(
			createAndAddToWishlist(userId, title, [productId]),
		).then((json: any) => {
			notify.show(strings.WISHLIST_TOAST_ADDED_TO_LIST, 'success', 2000);
			return json;
		});
	},
	onRemoveProductsFromWishlist(wishlistId: any, productIds: any) {
		return dispatch(
			removeProductsFromWishlist(wishlistId, productIds),
		).then((json: any) => {
			notify.show(
				strings.WISHLIST_TOAST_REMOVED_FROM_LIST,
				'success',
				2000,
			);
			return json;
		});
	},
	onAddProductsToWishlist(wishlistId: any, productIds: any) {
		return dispatch(addProductsToWishlist(wishlistId, productIds)).then(
			(json: any) => {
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
