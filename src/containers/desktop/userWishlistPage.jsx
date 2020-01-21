import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { Link } from 'react-router';
import { connect } from 'react-redux';
import { changePage } from 'Actions/page';
import { createWishlist, fetchUserWishlists } from 'Thunks/wishlist';
import { fetchCities } from 'Thunks/city';
import { PAGE_TYPES } from 'Constants/constants';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import SectionHeader from 'Components/core/common/sectionHeader';
import Button from 'Components/core/common/button';
import TextInputBox from 'Components/core/common/textInputBox';
import EmbedSvg from 'Components/core/common/embedSVG';
import WishlistCard from 'Components/common/wishlistCard';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';

class UserWishlistPageElements extends React.Component {
	state = {
		titleInputText: '',
		openModal: true,
	};

	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.USER_WISHLISTS_PAGE,
		});
		const {
			params: { userId },
			onMountDispatch,
		} = this.props;
		onMountDispatch(userId);
	}

	onHandleSubmit = e => {
		e.preventDefault();
		const {
			params: { userId },
			onRequestCreateWishlist,
		} = this.props.params;
		const { titleInputText } = this.state;
		if (titleInputText.length) {
			onRequestCreateWishlist(userId, titleInputText);
			this.setState({ titleInputText: '' });
		}
	};

	componentName = 'user-wishlist-page';

	emptyStateSvg = require('../../../static/svg/wishlist-empty.svg');

	renderNoWishlists() {
		return (
			<div className='empty-state-container'>
				<EmbedSvg
					path={this.emptyStateSvg}
					symbolID='empty'
					className='empty-svg'
				/>
				<h1 className='core-text-header text-header'>
					You have no wishlists
				</h1>
				<p className='core-text'>
					Explore more and wishlist some items
				</p>
				<Link to='/'>
					<Button styleClassName='empty-explore' primary={false}>
						EXPLORE MORE
					</Button>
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
		const { isFetching } = wishlistStore.get('status');

		const { ids: userWishlistIds } = wishlistStore.hasIn([
			'byUserId',
			userId,
		])
			? wishlistStore.getIn(['byUserId', userId])
			: { ids: new List([]) };

		const userWishlists = userWishlistIds.map(wId =>
			wishlistStore.getIn(['byId', wId]),
		);
		if (userWishlists.size === 0) {
			return isFetching === true
				? this.renderLoading()
				: this.renderNoWishlists();
		}

		return (
			<div className='wishlist-grid'>
				{userWishlists.map((w, i) => {
					// get first product image
					const defaultImageUrl =
						'https://cdn-imgix.headout.com/assets/images/wishlist/Placeholder.png';
					const { imageUrl } = productCardStore.hasIn([
						w.getIn(['tourGroupIds', 0]),
					])
						? productCardStore.getIn([w.getIn(['tourGroupIds', 0])])
						: { imageUrl: defaultImageUrl };
					return (
						<div key={i} className='wishlist-grid-item'>
							<WishlistCard
								linkTo={`/wishlists/${userId}/${userWishlistIds.get(
									i,
								)}`}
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
		const { isCreating } = wishlistStore.get('status');

		return (
			<div className='core-column-container core-content-container-pad wishlist-wrapper'>
				<SectionHeader title='Wishlists'>
					{userStore ? (
						<div>
							<TextInputBox
								className='cta-create-textbox'
								placeholder='Create new wishlist'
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
								disabled={isCreating}
								onClick={this.onHandleSubmit}
							>
								Create
							</Button>
						</div>
					) : null}
				</SectionHeader>
				{this.renderWishlists()}
			</div>
		);
	}
}

UserWishlistPageElements.propTypes = {
	params: PropTypes.object.isRequired,
	userStore: PropTypes.object,
	wishlistStore: PropTypes.object,
	productCardStore: PropTypes.object,
	onMountDispatch: PropTypes.func.isRequired,
	onRequestCreateWishlist: PropTypes.func,
};

const mapStateToProps = state => ({
	wishlistStore: state.get('wishlistStore'),
	productCardStore: state.getIn(['productStore', 'byCardId']),
	userStore: StateUtils.getUser(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch(userId) {
		dispatch(changePage(PAGE_TYPES.USER_WISHLIST));
		dispatch(fetchCities());
		dispatch(fetchUserWishlists(userId));
	},
	onRequestCreateWishlist(userId, title) {
		dispatch(createWishlist(userId, title));
	},
});

const getTitle = () => 'Wishlists';
const getCanonicalUrl = ({ params }) => `/wishlists/user/${params.userId}`;
const isNoIndex = () => true;

const fetchData = ({ store, params }) => {
	const dispatch = store.dispatch;
	const { userId } = params;
	return Promise.all([
		dispatch(changePage(PAGE_TYPES.USER_WISHLIST)),
		dispatch(fetchCities()),
		dispatch(fetchUserWishlists(userId)),
	]);
};

const asUserWishlistServerPage = asDesktopServerPage({
	isNoIndex,
	getTitle,
	getCanonicalUrl,
	preRender: fetchData,
});
const connectUserWishlistPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const createUserWishlistPage = comp =>
	asUserWishlistServerPage(connectUserWishlistPage(comp));
const UserWishlistPage = createUserWishlistPage(UserWishlistPageElements);

export default UserWishlistPage;
