import React from 'react';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import CollectionsPageBase, {
	connectCollectionsPage,
} from '../common/collectionsPage';
import Heading from 'Components/common/heading';
import CategoryCardList from 'Components/mobile/categoryCardList';
import HelmetUtilities from 'Utils/helmetUtils';

class CollectionsPageElements extends CollectionsPageBase {
	updateDocumentTitle = () => {
		document.title = this.props.cityDisplayName
			? CollectionsPageElements.retrieveTitle(this.props.cityDisplayName)
			: document.title;
	};
	render() {
		const {
			router: {
				query: { lang },
			},
			helmetFunctions,
			cityDisplayName,
			categoryMap,
			superCategoryIds,
		} = this.props;
		return (
			<div className='category-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='feed-container'>
					<Heading
						headingDesc='Discover experiences based on these themes'
						className='feed-elements-heading'
					>
						<h2>{`Top Collections in ${cityDisplayName}`}</h2>
					</Heading>
					<CategoryCardList
						paramLang={lang}
						categoryMap={categoryMap}
						categoryIds={superCategoryIds}
						showAll={true}
					/>
				</div>
			</div>
		);
	}
}

const makeMobileCollectionsPage = comp =>
	withRouter(connectCollectionsPage(comp));

const CollectionsPage = makeMobileCollectionsPage(CollectionsPageElements);

export default withCookies(CollectionsPage);
