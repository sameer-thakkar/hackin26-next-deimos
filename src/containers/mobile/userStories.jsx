import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { OrderedMap } from 'immutable';
import EnvUtils from 'Utils/envUtils';
import { getZuckInstance } from 'Utils/modifiedZuck'; /* eslint-disable import/imports-first */
/* Components */
import Loader from 'Components/core/common/pageLoader';
import HeaderCategoryPageDesktop from 'Components/core/common/feedSectionHeader';
import HeaderCategoryPageMobile from 'Components/common/heading';
import HeaderProductPage from 'Components/common/htmlSection';
import ArrowButtonList from 'Components/common/arrowButtonList';
/* Thunks */
import {
	fetchUGCUploadsByCategory,
	fetchUGCUploadsByProduct,
} from 'Thunks/ugcUploads';
/* Utils */
import IntegerUtils from 'Utils/integerUtils';
import PlatformUtils from 'Utils/platformUtils';

const MODE = { CATEGORY_PAGE: 'CATEGORY_PAGE', PRODUCT_PAGE: 'PRODUCT_PAGE' };
const MIN_STORIES_ALLOWED = 3;

// FIXME: The library uses DOm node manipulation. Not good. Entire component needs refactor.

// if (!EnvUtils.isServer()) {
// 	if (PlatformUtils.isDesktop()) {
// 		require('Less/desktop/user-stories-list.less');
// 	} else {
// 		require('Less/mobile/user-stories-list.less');
// 	}
// }

class UserStoriesListElements extends React.PureComponent {
	static propTypes = {
		categoryId: PropTypes.string,
		productId: PropTypes.number,
		mode: PropTypes.string.isRequired,
		fetchStoriesByCategory: PropTypes.func,
		fetchStoriesByTourGroup: PropTypes.func,
		userIdToUploadsMap: PropTypes.object,
	};

	constructor(props) {
		super(props);
		const { userIdToUploadsMap } = this.props;
		this.state = {
			shouldShowStories:
				!!userIdToUploadsMap &&
				userIdToUploadsMap.size > MIN_STORIES_ALLOWED,
		};
		if (!userIdToUploadsMap) {
			this.fetchUGCUploads();
		}
	}

	componentDidMount() {
		const { userIdToUploadsMap } = this.props;
		if (!userIdToUploadsMap) {
			this.fetchUGCUploads();
		}
		const storiesMap = userIdToUploadsMap;
		this.setState({
			shouldShowStories:
				!!storiesMap && storiesMap.size > MIN_STORIES_ALLOWED,
		});
		if (userIdToUploadsMap && this.state.shouldShowStories) {
			this.initZuck();
		}
	}

	componentDidUpdate(prevProps) {
		const { userIdToUploadsMap } = this.props;
		if (
			prevProps.userIdToUploadsMap !== userIdToUploadsMap &&
			userIdToUploadsMap &&
			this.state.shouldShowStories
		) {
			this.initZuck();
		}
		if (userIdToUploadsMap !== prevProps.userIdToUploadsMap) {
			if (
				userIdToUploadsMap &&
				userIdToUploadsMap.size <= MIN_STORIES_ALLOWED
			) {
				return;
			}
			this.setState({ shouldShowStories: true });
		}
	}

	componentWillUnmount() {
		const zuckModalNode = document.getElementById('zuck-modal');
		if (zuckModalNode) {
			zuckModalNode.remove();
		}
	}

	getDesktopHeader() {
		if (this.isProductPageMode()) {
			return (
				<HeaderProductPage
					heading='Watch live user stories'
					htmlContent='<p>Watch incredible shots of this experience taken by our users.</p>'
				/>
			);
		}
		return (
			<div className='core-column-container'>
				<div className='core-content-section-separator' />
				<HeaderCategoryPageDesktop title='Live user stories' />
			</div>
		);
	}

	getMobileHeader() {
		if (this.isProductPageMode()) {
			return (
				<HeaderProductPage
					heading='Watch live user stories'
					htmlContent='<p>Watch incredible shots of this experience taken by our users.</p>'
				/>
			);
		}
		return (
			<div className='feed-container'>
				<HeaderCategoryPageMobile
					headingDesc='Watch incredible shots of Headout experiences taken by our users'
					className='feed-elements-heading'
				>
					<h2>{'Watch live user stories'}</h2>
				</HeaderCategoryPageMobile>
			</div>
		);
	}

	getPlatformAwareImageUrl({ url }) {
		return `${url}?auto=compress&fit=fill&fm=pjpg&h=1920&w=1080&bg=000000`;
	}

	getFakeDatTimestampFromUrl({ url }) {
		const hrsAgoInt = IntegerUtils.intInRangeFromString(url, 3, 48);
		return moment()
			.subtract('hours', hrsAgoInt)
			.unix();
	}

	isProductPageMode = () => this.props.mode === MODE.PRODUCT_PAGE;

	fetchUGCUploads = () => {
		const {
			mode,
			fetchStoriesByCategory,
			categoryId,
			productId,
			fetchStoriesByTourGroup,
		} = this.props;
		if (mode === MODE.CATEGORY_PAGE) {
			fetchStoriesByCategory(categoryId);
		} else if (mode === MODE.PRODUCT_PAGE) {
			fetchStoriesByTourGroup(productId);
		}
	};

	initZuck() {
		const zuckDomElement = document.getElementById(
			this.constructStoryListId(),
		);
		if (!zuckDomElement) {
			return;
		}
		this.zuck = getZuckInstance(zuckDomElement, {
			cubeEffect: false,
			id: this.constructStoryListId(),
			skin: 'snapgram',
			autoFullScreen: true,
			backNative: false,
			callbacks: {
				onOpen: (storyId, callback) => {
					this.scrollToTop();
					this.toggleBodyOverflow(false);
					callback();
					setTimeout(() => window.scrollTo(0, 0), 500);
				},
				onClose: (storyId, callback) => {
					this.toggleBodyOverflow(true);
					this.scrollToOriginalPos();
					callback();
				},
			},
			language: {
				// visitLink: 'Checkout this experience',
			},
		});
		this.addToZuck();
	}

	scrollToTop = () => {
		this.lastYScrollPost = window.scrollY;
		window.scrollTo(0, 0);
	};

	scrollToOriginalPos = () => {
		setTimeout(() => window.scrollTo(0, this.lastYScrollPost), 50);
	};

	addToZuck() {
		const zuckRef = this.zuck;
		// TODO: Sort entire thing by photos per user.
		const orderedUploadsMap = new OrderedMap(
			this.props.userIdToUploadsMap
				.valueSeq()
				.sortBy(x => -x.size)
				.map(x => [x.getIn([0, 'uploaderId']), x]),
		);
		orderedUploadsMap.reverse().forEach((uploads, userId) => {
			const firstUpload = uploads.get(0);
			const story = {
				id: userId,
				name: firstUpload.get('uploaderName').split(' ')[0],
				photo: `${firstUpload.get(
					'url',
				)}?fit=facearea&w=150&h=150&facepad=1.5`,
				items: uploads
					.map((upload, index) => {
						const url = this.getPlatformAwareImageUrl(upload);
						const caption = upload.get('caption');
						return {
							id: index,
							type: 'photo',
							src: url,
							link: `https://www.headout.com/tour/${upload.get(
								'tourGroupId',
							)}`,
							linkText:
								this.isProductPageMode() && caption
									? caption
									: upload.get('experienceName'),
							time: this.getFakeDatTimestampFromUrl(upload),
						};
					})
					.toArray(),
			};
			zuckRef.update(story);
		});
	}

	toggleBodyOverflow = overflow => {
		if (!overflow) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'overflow-hidden'
					: ' overflow-hidden';
		} else if (overflow) {
			window.document.body.className = window.document.body.className.replace(
				/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
				'',
			);
		}
	};

	scrollStoriesDiv = value => {
		this.storiesNode.scrollBy({
			top: 0,
			left: value,
			behavior: 'smooth',
		});
	};

	constructStoryListId = () =>
		`user-stories-wrapper-${this.props.mode}-${this.props.categoryId ||
			this.props.productId}`;

	render() {
		if (!this.state.shouldShowStories || !this.props.userIdToUploadsMap) {
			return null;
		}
		return (
			<div
				className={`user-stories-container ${
					this.props.userIdToUploadsMap.size <= 6
						? 'arrows-hidden'
						: ''
				}`}
			>
				{this.getMobileHeader()}
				{!this.props.userIdToUploadsMap ? <Loader /> : null}
				{/* <div className='user-stories-wrapper' id='user-stories-wrapper' /> */}
				<ArrowButtonList
					onNext={() => this.scrollStoriesDiv(300)}
					onPrev={() => this.scrollStoriesDiv(-300)}
				>
					<div
						className='user-stories-wrapper'
						id={this.constructStoryListId()}
						ref={node => {
							this.storiesNode = node;
						}}
					/>
				</ArrowButtonList>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { categoryId, productId, mode } = ownProps;
	let userIdToUploadsMap;
	if (mode === MODE.CATEGORY_PAGE) {
		userIdToUploadsMap = state.getIn([
			'ugcUploads',
			'byCategoryId',
			categoryId,
		]);
	} else if (mode === MODE.PRODUCT_PAGE) {
		userIdToUploadsMap = state.getIn([
			'ugcUploads',
			'byTourGroupId',
			productId,
		]);
	}
	return {
		userIdToUploadsMap,
	};
};

const mapDispatchToProps = (dispatch, _ownProps) => ({
	fetchStoriesByCategory(categoryId) {
		dispatch(fetchUGCUploadsByCategory({ categoryId }));
	},
	fetchStoriesByTourGroup(tourGroupId) {
		dispatch(fetchUGCUploadsByProduct({ tourGroupId }));
	},
});

const connectUserStories = connect(mapStateToProps, mapDispatchToProps);
const UserStoriesList = connectUserStories(UserStoriesListElements);

export default UserStoriesList;
