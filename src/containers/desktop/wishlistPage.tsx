import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';

import Button from 'Components/common/button';
import ProductCard from 'Components/common/productCardComponent';
import SectionHeader from 'Components/common/sectionHeader';
import WishlistModal from 'Components/desktop/wishlistModal';

import { EmptySvg } from 'Assets/svg/wishlistEmpty';

import { getUser } from 'Utils/stateUtils';

import { fetchCities } from 'Thunks/city';
import { createWishlist, fetchUserWishlists } from 'Thunks/wishlist';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type WishlistPageElementsProps = {
	params?: any;
	userStore?: any;
	wishlistStore?: any;
	productCardStore?: any;
	cityStore?: any;
	onMountDispatch?: (...args: any[]) => any;
	onRequestCreateWishlist?: (...args: any[]) => any;
};

class WishlistPageElements extends React.Component<WishlistPageElementsProps> {
	state = {
		openWishlistModal: false,
	};

	componentDidMount() {
		const { onMountDispatch, params } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch(params.userId);
	}

	renderEmpty() {
		return (
			<div className='empty-state-container'>
				<EmptySvg className='empty-svg' />
				<h1 className='core-text-header text-header'>
					{strings.WISHLIST_EMPTY_WISHLIST}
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
		const wishlist = wishlistStore?.byId?.[wishlistId];
		const { isFetching } = wishlistStore?.status ?? {};

		const renderProductIds = wishlist?.tourGroupIds.filter(
			(id: any) => productCardStore?.[id],
		);

		if (renderProductIds.length === 0) {
			return isFetching === true
				? this.renderLoading()
				: this.renderEmpty();
		}

		return (
			<div className='wishlist-list-wrapper'>
				<div className='wishlist-grid-wrapper'>
					{renderProductIds.map((id: any, i: any) => {
						const props = { id: Number(id), showCityName: true };
						return (
							<ProductCard
								key={i}
								{...props}
								// @ts-expect-error TS(2769): No overload matches this call.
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
		const wishlist = wishlistStore?.byId?.[wishlistId];

		return (
			<div className='core-column-container core-content-container-pad wishlist-wrapper'>
				<SectionHeader title={wishlist?.title} />
				{this.renderProductCards()}
				<div className='cta-container'>
					<Link prefetch={false} href='/'>
						<a>
							<Button
								styleClassName='empty-explore'
								primary={false}
							>
								{strings.EXPLORE_MORE}
							</Button>
						</a>
					</Link>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = (state: any) => ({
	wishlistStore: state?.wishlistStore,
	productCardStore: state?.productStore?.byCardId,
	userStore: getUser(state),
	cityStore: state?.city,
});

const mapDispatchToProps = (dispatch: any) => ({
	onMountDispatch(userId: any) {
		dispatch(changePage(PAGE_TYPE.WISHLIST));
		dispatch(fetchCities());
		dispatch(fetchUserWishlists(userId));
	},
	onRequestCreateWishlist(userId: any, title: any) {
		dispatch(createWishlist(userId, title));
	},
});

const connectWishlistPage = connect(mapStateToProps, mapDispatchToProps);

const createWishlistPage = (comp: any) => connectWishlistPage(comp);

const WishlistPage = createWishlistPage(WishlistPageElements);

export default WishlistPage;
