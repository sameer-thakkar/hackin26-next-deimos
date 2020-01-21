import React from 'react';
import PropTypes from 'prop-types';
import { List, Map } from 'immutable';
import { connect } from 'react-redux';
import Modal from '../core/common/modal';
import TextInputBox from '../core/common/textInputBox';
import Button from '../core/common/button';
import EmbedSvg from '../core/common/embedSVG';
import {
	addProductsToWishlist,
	createAndAddToWishlist,
	createWishlist,
	removeProductsFromWishlist,
} from 'Thunks/wishlist';
import { addPendingWishlistProduct, hideWishlistModal } from 'Actions/wishlist';
import StateUtils from 'Utils/stateUtils';
import { notify } from 'Utils/notify';
import ImageUtils from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import LoginWrapper from '../common/loginWrapper';

class WishlistModalElements extends React.PureComponent {
	state = {
		titleInputText: '',
	};

	componentDidUpdate() {
		this.onHandlePendingProduct();
	}

	onHandleSubmit = e => {
		e.preventDefault();
		const { userId, productCard, onCreateAndAddToWishlist } = this.props;
		const { titleInputText } = this.state;
		const { id: productId } = productCard;
		if (titleInputText.length) {
			onCreateAndAddToWishlist(userId, titleInputText, productId);
			this.setState({ titleInputText: '' });
		}
	};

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
		const { isAdding, isRemoving } = wishlistStore.get('status');
		if (wishlistIds.size === 1 && !isAdding && !isRemoving) {
			const wishlistId = wishlistIds.get(0);
			const wishlist = wishlists.get(wishlistId);
			this.onHandleWishlist(wishlistId, wishlist);
			onClose();
		}
	};

	componentName = 'wishlist-popup';

	componentDidCatch(_error) {
		// Display fallback UI
		this.setState({
			hasError: true,
		});
	}

	heartSvg = require('../../../static/svg/heart-icon.svg');

	closeSvg = require('../../../static/svg/product-card.svg');

	render() {
		const {
			open,
			userId,
			productCard,
			wishlistIds,
			wishlists,
			isAnyWishlisted,
			onClose,
			onAddPendingWishlistProduct,
		} = this.props;
		if (!productCard) {
			return null;
		}
		const { id: productId, imageUrl } = productCard;
		let srcImageUrl = imageUrl;
		// it could be from the product map where the model is different
		if (!imageUrl) {
			srcImageUrl = productCard.getIn(['imageUploads', 0, 'url']);
		}
		const computedImageSrc = ImageUtils.getImgixImageUrlFixed(
			srcImageUrl,
			290,
			440,
		);
		const descriptionCopy = userId
			? `${strings.formatString(
					strings.DPWL_DESCRIPTION,
					isAnyWishlisted ? 'Voila! ' : '',
					isAnyWishlisted ? '' : 'not',
			  )}
            ${strings.DPWL_PERSONALISE}`
			: strings.DPWL_LOVE_THIS;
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
						Add to Wishlist
					</p>
					<hr className='core-section-divider section-divider' />
					<p className='block core-text wishlist-text'>
						{descriptionCopy}
					</p>
					{userId ? (
						<div className='wishlist-action-container'>
							<TextInputBox
								placeholder='Create new wishlist'
								name='title'
								value={this.state.titleInputText}
								maxLength={100}
								onChange={e => {
									this.setState({
										titleInputText: e.target.value,
									});
								}}
								onKeyPress={e => {
									const keyCode = e.keyCode
										? e.keyCode
										: e.which;
									if (keyCode === 13) {
										this.onHandleSubmit(e);
									}
								}}
							/>
							<Button
								styleClassName='cta-button'
								onClick={this.onHandleSubmit}
							>
								Create
							</Button>
						</div>
					) : null}
					<div className='title-container'>
						{userId ? (
							wishlistIds.map((wishlistId, i) => {
								const wishlist = wishlists.get(wishlistId);
								const { title, tourGroupIds } = wishlist;
								const isWishlisted =
									tourGroupIds.indexOf(
										productId.toString(),
									) !== -1;
								return (
									<div
										key={i}
										className='title-item'
										onClick={() => {
											this.onHandleWishlist(
												wishlistId,
												wishlist,
											);
										}}
									>
										<p className='block core-text title-text'>
											{title}
										</p>
										<EmbedSvg
											className='heart-svg'
											path={this.heartSvg}
											symbolID={
												isWishlisted === true
													? 'filled'
													: 'grey-stroke'
											}
										/>
									</div>
								);
							})
						) : (
							<div className='login-button-container'>
								<LoginWrapper
									onClick={() => {
										onAddPendingWishlistProduct(productId);
									}}
								/>
							</div>
						)}
					</div>
				</div>
				<EmbedSvg
					path={this.closeSvg}
					className='modal-close'
					symbolID='close'
					onClick={e => {
						onClose(e);
					}}
				/>
			</Modal>
		);
	}
}

WishlistModalElements.propTypes = {
	open: PropTypes.bool.isRequired,
	userId: PropTypes.string,
	productCard: PropTypes.object,
	wishlists: PropTypes.object,
	wishlistIds: PropTypes.object,
	pendingProductId: PropTypes.string,
	onClose: PropTypes.func.isRequired,
	onRemoveProductsFromWishlist: PropTypes.func.isRequired,
	onAddPendingWishlistProduct: PropTypes.func.isRequired,
	onAddProductsToWishlist: PropTypes.func.isRequired,
	onCreateWishlist: PropTypes.func.isRequired,
	onCreateAndAddToWishlist: PropTypes.func.isRequired,
	isAnyWishlisted: PropTypes.bool,
	wishlistStore: PropTypes.object.isRequired,
};

const mapStateToProps = state => {
	const { wishlistStore, productStore } = state;
	const productCards = productStore.get('byCardId');
	const open = wishlistStore.getIn(['forModal', 'open']);
	let userId;
	let productCard;
	let wishlists = new Map({});
	let wishlistIds = new List([]);
	let isAnyWishlisted = false;
	const user = StateUtils.getUser(state);
	if (user) {
		userId = user.get('customerId').toString();
		wishlistIds =
			wishlistStore.getIn(['byUserId', userId, 'ids']) || new List([]);
		wishlists = wishlistIds.reduce((acc, wId) => {
			const w = wishlistStore.getIn(['byId', wId]);
			return acc.set(wId, w);
		}, new Map({}));
	}
	const { targetProductId, pendingProductId } = wishlistStore.get('forModal');
	if (targetProductId) {
		productCard =
			productCards.get(targetProductId.toString()) ||
			productStore.getIn(['byId', targetProductId.toString()]);
		const productIds = wishlistIds.reduce(
			(acc, wId) => acc.concat(wishlists.getIn([wId, 'tourGroupIds'])),
			new List([]),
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
			notify.show('Created new wishlist', 'success', 2000);
			return json;
		});
	},
	onCreateAndAddToWishlist(userId, title, productId) {
		return dispatch(
			createAndAddToWishlist(userId, title, [productId]),
		).then(json => {
			notify.show('Added to wishlist', 'success', 2000);
			return json;
		});
	},
	onRemoveProductsFromWishlist(wishlistId, productIds) {
		return dispatch(
			removeProductsFromWishlist(wishlistId, productIds),
		).then(json => {
			notify.show('Removed from wishlist', 'success', 2000);
			return json;
		});
	},
	onAddProductsToWishlist(wishlistId, productIds) {
		return dispatch(addProductsToWishlist(wishlistId, productIds)).then(
			json => {
				notify.show('Added to wishlist', 'success', 2000);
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
