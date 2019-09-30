import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { PAGE_TYPES } from 'Constants/constants';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import { changePage } from 'Actions/page';
import { fetchProductCards } from 'Thunks/product';
import Analytics from 'Utils/analytics';
import TextInputBox from 'Components/core/common/textInputBox';
import Button from 'Components/core/common/button';
import TextArea from 'Components/core/common/textArea';
import UrlUtils from 'Utils/urlUtils';
import DangerousHTML from 'Components/core/common/dangerousHTML';

const embedLoc = require('../../../build/config/assets.json');

class EmbedCreatePageElements extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onRequestProductList: PropTypes.func.isRequired,
		productCardStore: PropTypes.object.isRequired,
	};

	state = {
		ready: false,
		offerId: '',
		affiliateId: '',
		productIdsText: '',
		productIdList: [],
	};

	componentDidMount() {
		const { onMountDispatch, location } = this.props;
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.EMBED_CREATE_PAGE,
		});
		const { offer_id: oId, aff_id: aId } = location.query;
		this.setState({ offerId: oId, affiliateId: aId });
		onMountDispatch();
	}

	componentDidUpdate() {
		if (window.headout) {
			new window.headout.Embed().run();
		}
	}

	onSubmit = () => {
		const { productIdsText } = this.state;
		const productIdList = productIdsText
			.split(',')
			.map(id => id.trim())
			.filter(id => id.length);
		if (productIdList.length) {
			this.setState({ productIdList });
			this.props.onRequestProductList(productIdList);
		}
	};

	getEmbedSnippetString = () => {
		const { productIdList, offerId, affiliateId } = this.state;
		const { productCardStore } = this.props;
		const productHtmlString = productIdList
			.filter(id => productCardStore.has(id))
			.reduce((acc, id) => {
				const product = productCardStore.get(id);
				const { name, tourGroupUrl } = product;
				const htmlString = `<a data-pid="${id}" href="${UrlUtils.getBaseUrl()}${tourGroupUrl}">${name}</a>`;
				return `${acc}${htmlString}`;
			}, '');
		/* eslint-disable max-len */
		return `<script async src="${embedLoc.main.js}" charset="utf-8"></script>\n<div data-oid="${offerId}" data-aid="${affiliateId}" data-type="product-card" data-layout="grid" class="headout-embed">${productHtmlString}</div>`;
		/* eslint-enable max-len */
	};

	render() {
		return (
			<div className='core-column-container core-content-container-pad embed-create-container'>
				<h1 className='core-text core-text-header'>
					Preview Product Card Embed
				</h1>
				<div className='input-container'>
					<TextInputBox
						className='input-box'
						placeholder='Enter Product Ids in comma-separated format e.g 508,517'
						onChange={e => {
							const { value } = e.target;
							this.setState({ productIdsText: value });
						}}
						onKeyPress={e => {
							const keyCode = e.keyCode ? e.keyCode : e.which;
							if (keyCode === 13) {
								this.onSubmit(e);
							}
						}}
					/>
					<Button
						styleClassName='input-button'
						onClick={this.onSubmit}
					>
						PREVIEW
					</Button>
				</div>
				<div className='affiliate-input-container'>
					<p className='input-label'>Offer ID: </p>
					<TextInputBox
						className='offer-id-box'
						value={this.state.offerId}
						placeholder='Offer ID'
						onChange={e => {
							const { value } = e.target;
							this.setState({ offerId: value });
						}}
					/>
					<p>Affiliate ID: </p>
					<TextInputBox
						className='affiliate-id-box'
						value={this.state.affiliateId}
						placeholder='Affiliate ID'
						onChange={e => {
							const { value } = e.target;
							this.setState({ affiliateId: value });
						}}
					/>
				</div>
				<DangerousHTML
					className='headout-embed-preview'
					html={this.getEmbedSnippetString()}
				/>
				<h1 className='core-text core-text-header'>
					Copy this code snippet
				</h1>
				<div className='embed-snippet-container'>
					<TextArea
						readOnly
						rows={3}
						cols={120}
						className='embed-snippet'
						value={this.getEmbedSnippetString()}
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => ({
	productCardStore: state.getIn(['productStore', 'byCardId']),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.EMBED_CREATE));
	},
	onRequestProductList(productIds) {
		return dispatch(fetchProductCards({ productIds }));
	},
});

const getTitle = () => 'Headout: Create Embed';
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/embed/create`;

const fetchData = ({ store }) => {
	const dispatch = store.dispatch;
	return Promise.all([dispatch(changePage(PAGE_TYPES.EMBED_CREATE))]);
};

const asServerPage = asDesktopServerPage({
	getTitle,
	getCanonicalUrl,
	preRender: fetchData,
});
const connectPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const createPage = comp => asServerPage(connectPage(comp));
const EmbedCreatePage = createPage(EmbedCreatePageElements);

export default EmbedCreatePage;
