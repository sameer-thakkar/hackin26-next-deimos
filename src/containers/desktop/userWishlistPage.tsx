import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';

import Button from 'Components/common/button';
import SectionHeader from 'Components/common/sectionHeader';
import TextInputBox from 'Components/common/textInputBox';
import WishlistCard from 'Components/common/wishlistCard';

import { EmptySvg } from 'Assets/svg/wishlistEmpty';

import { getUser } from 'Utils/stateUtils';

import { fetchCities } from 'Thunks/city';
import { createWishlist, fetchUserWishlists } from 'Thunks/wishlist';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type UserWishlistPageElementsProps = {
	params?: any;
	userStore?: any;
	wishlistStore?: any;
	productCardStore?: any;
	onMountDispatch?: (...args: any[]) => any;
	onRequestCreateWishlist?: (...args: any[]) => any;
};

type UserWishlistPageElementsState = any;

class UserWishlistPageElements extends React.Component<
	UserWishlistPageElementsProps,
	UserWishlistPageElementsState
> {
	state = {
		titleInputText: '',
		openModal: true,
	};

	componentDidMount() {
		const {
			params: { userId },
			onMountDispatch,
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch(userId);
	}

	onHandleSubmit = (e: any) => {
		e.preventDefault();
		const {
			params: { userId },
			onRequestCreateWishlist,
		} = this.props;
		const { titleInputText } = this.state;
		if (titleInputText.length) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onRequestCreateWishlist(userId, titleInputText);
			this.setState({ titleInputText: '' });
		}
	};

	componentName = 'user-wishlist-page';

	renderNoWishlists() {
		return (
			<div className='empty-state-container'>
				<EmptySvg className='empty-svg' />
				<h1 className='core-text-header text-header'>
					You have no wishlists
				</h1>
				<p className='core-text'>
					Explore more and wishlist some items
				</p>
				<Link prefetch={false} href='/'>
					<a>
						<Button styleClassName='empty-explore' primary={false}>
							{strings.EXPLORE_MORE}
						</Button>
					</a>
				</Link>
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

	renderWishlists() {
		const {
			wishlistStore,
			productCardStore,
			params: { userId },
		} = this.props;
		const { isFetching } = wishlistStore?.status ?? {};

		const { ids: userWishlistIds } = wishlistStore?.byUserId?.[userId]
			? wishlistStore?.byUserId?.[userId] ?? {}
			: { ids: [] };

		const userWishlists = userWishlistIds.map(
			(wId: any) => wishlistStore?.byId?.[wId],
		);
		if (userWishlists.length === 0) {
			return isFetching === true
				? this.renderLoading()
				: this.renderNoWishlists();
		}

		return (
			<div className='wishlist-grid'>
				{userWishlists.map((w: any, i: any) => {
					// get first product image
					const defaultImageUrl =
						'https://cdn-imgix.headout.com/assets/images/wishlist/Placeholder.png';
					const { imageUrl } = productCardStore?.w?.tourGroupIds?.[0]
						? productCardStore?.[w?.tourGroupIds?.[0]] ?? {}
						: { imageUrl: defaultImageUrl };
					return (
						<div key={i} className='wishlist-grid-item'>
							<WishlistCard
								linkTo={`/wishlists/${userId}/${userWishlistIds?.[i]}`}
								linkHref={'/wishlists/[userId]/[wishlistId]'}
								wishlist={w}
								imageUrl={imageUrl}
							/>
						</div>
					);
				})}
			</div>
		);
	}

	render() {
		const { userStore, wishlistStore } = this.props;
		const { isCreating } = wishlistStore?.status ?? {};

		return (
			<div className='core-column-container core-content-container-pad wishlist-wrapper'>
				<SectionHeader title={strings.UPP_TABS.WISHLISTS}>
					{userStore ? (
						<div>
							<TextInputBox
								className='cta-create-textbox'
								placeholder={strings.WISHLIST_CREATE_NEW}
								value={this.state.titleInputText}
								maxLength={100}
								// @ts-expect-error TS(7006): Parameter 'e' implicitly has an 'any' type.
								onChange={e => {
									this.setState({
										titleInputText: e.target.value,
									});
								}}
								// @ts-expect-error TS(7006): Parameter 'e' implicitly has an 'any' type.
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
								disabled={isCreating}
								onClick={this.onHandleSubmit}
							>
								{strings.WISHLIST_CREATE_BUTTON}
							</Button>
						</div>
					) : null}
				</SectionHeader>
				{this.renderWishlists()}
			</div>
		);
	}
}

const mapStateToProps = (state: any) => ({
	wishlistStore: state?.wishlistStore,
	productCardStore: state?.productStore?.byCardId,
	userStore: getUser(state),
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

const connectUserWishlistPage = connect(mapStateToProps, mapDispatchToProps);

const createUserWishlistPage = (comp: any) => connectUserWishlistPage(comp);

const UserWishlistPage = createUserWishlistPage(UserWishlistPageElements);

export default UserWishlistPage;
