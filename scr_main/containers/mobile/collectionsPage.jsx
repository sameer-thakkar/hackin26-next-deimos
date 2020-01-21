import React from 'react';
import { withCookies } from 'react-cookie';
import CollectionsPageBase, {
	connectCollectionsPage,
	serverFunctions,
} from '../common/collectionsPage';
import Heading from 'Components/common/heading';
import CategoryCardList from 'Components/mobile/categoryCardList';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';

class CollectionsPageElements extends CollectionsPageBase {
	updateDocumentTitle = () => {
		document.title = this.props.cityDisplayName
			? CollectionsPageElements.retrieveTitle(this.props.cityDisplayName)
			: document.title;
	};
	render() {
		return (
			<div className='category-page-wrapper'>
				<div className='feed-container'>
					<Heading
						headingDesc='Discover experiences based on these themes'
						className='feed-elements-heading'
					>
						<h2>{`Top Collections in ${this.props.cityDisplayName}`}</h2>
					</Heading>
					<CategoryCardList
						categoryIds={this.props.superCategoryIds}
						showAll={true}
					/>
				</div>
			</div>
		);
	}
}

const asMobileCollectionsPage = asMobileServerPage(serverFunctions);
const makeMobileCollectionsPage = comp =>
	asMobileCollectionsPage(connectCollectionsPage(comp));

const CollectionsPage = makeMobileCollectionsPage(CollectionsPageElements);

export default withCookies(CollectionsPage);
