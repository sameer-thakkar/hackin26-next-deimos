import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { changePage } from 'Actions/page';
import { PAGE_TYPE } from 'Constants/constants';
import { createWishlist, fetchUserWishlists } from 'Thunks/wishlist';
import { fetchCities } from 'Thunks/city';
import SectionHeader from 'Components/common/sectionHeader';
import Button from 'Components/common/button';
import EmbedSvg from 'Components/common/embedSVG';
import ProductCard from 'Components/common/productCardComponent';
import WishlistModal from 'Components/desktop/wishlistModal';
import StateUtils from 'Utils/stateUtils';

class WishlistPageElements extends React.Component {
	state = {
		openWishlistModal: false,
	};

	componentDidMount() {
		const { onMountDispatch, params } = this.props;
		onMountDispatch(params.userId);
	}

	emptyStateSvg = require('Static/svg/wishlist-empty.svg');

	renderEmpty() {
		return (
			<div className='empty-state-container'>
				<EmbedSvg
					path={this.emptyStateSvg}
					symbolID='empty'
					className='empty-svg'
				/>
				<h1 className='core-text-header text-header'>
					Oops! Looks like you've forgotten to fill your wishlist.
				</h1>
			</div>
		);
	}

	renderLoading() {
		return (
			<div className='loader-container'>
				<div className='core-loader' />
			</div>
		);
	}

	renderProductCards() {
		const { wishlistStore, productCardStore } = this.props;
		const { wishlistId } = this.props.params;
		const wishlist = wishlistStore.getIn(['byId', wishlistId]);
		const { isFetching } = wishlistStore.getIn(['status']);

		const renderProductIds = wishlist
			.get('tourGroupIds')
			.filter(id => productCardStore.has(id));

		if (renderProductIds.size === 0) {
			return isFetching === true
				? this.renderLoading()
				: this.renderEmpty();
		}

		return (
			<div className='wishlist-list-wrapper'>
				<div className='wishlist-grid-wrapper'>
					{renderProductIds.map((id, i) => {
						const props = { id: Number(id), showCityName: true };
						return (
							<ProductCard
								key={i}
								{...props}
								cardIndex={i}
								className='product-card-v2 wishlist-card'
							/>
						);
					})}
				</div>
			</div>
		);
	}

	render() {
		const { wishlistStore } = this.props;
		const { wishlistId } = this.props.params;
		const wishlist = wishlistStore.getIn(['byId', wishlistId]);

		return (
			<div className='core-column-container core-content-container-pad wishlist-wrapper'>
				<SectionHeader title={wishlist.get('title')} />
				{this.renderProductCards()}
				<div className='cta-container'>
					<Link prefetch={false} href='/'>
						<a>
							<Button
								styleClassName='empty-explore'
								primary={false}
							>
								EXPLORE MORE
							</Button>
						</a>
					</Link>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

WishlistPageElements.propTypes = {
	params: PropTypes.object.isRequired,
	userStore: PropTypes.object,
	wishlistStore: PropTypes.object,
	productCardStore: PropTypes.object,
	cityStore: PropTypes.object,
	onMountDispatch: PropTypes.func.isRequired,
	onRequestCreateWishlist: PropTypes.func.isRequired,
};

const mapStateToProps = state => ({
	wishlistStore: state.get('wishlistStore'),
	productCardStore: state.getIn(['productStore', 'byCardId']),
	userStore: StateUtils.getUser(state),
	cityStore: state.get('city'),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch(userId) {
		dispatch(changePage(PAGE_TYPE.WISHLIST));
		dispatch(fetchCities());
		dispatch(fetchUserWishlists(userId));
	},
	onRequestCreateWishlist(userId, title) {
		dispatch(createWishlist(userId, title));
	},
});

const connectWishlistPage = connect(mapStateToProps, mapDispatchToProps);

const createWishlistPage = comp => connectWishlistPage(comp);

const WishlistPage = createWishlistPage(WishlistPageElements);

export default WishlistPage;
