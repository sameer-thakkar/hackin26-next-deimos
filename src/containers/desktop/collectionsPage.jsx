import React from 'react';
import withCookies from 'HOC/withCookies';
import CategoryCardGrid from 'Components/common/categoryCardGrid';
import ShadowHeader from 'Components/desktop/shadowHeading';
import Sidebar from 'Components/common/sidebar';
import CollectionsPageBase, {
	connectCollectionsPage,
} from '../common/collectionsPage';
import HelmetUtilities from 'Utils/helmetUtils';

class CollectionsPageElements extends CollectionsPageBase {
	render() {
		const categoryCardAppendParams = '';
		const sidebar =
			this.props.superCategories.size > 8 ? (
				<div className='sidebar-wrapper'>
					<Sidebar
						title='Top Collections'
						sidebarObjects={this.getSidebarTopCollections()}
					/>
				</div>
			) : (
				''
			);
		return (
			<div className='category-page-wrapper'>
				<HelmetUtilities {...this.props.helmetFunctions} />
				<ShadowHeader
					className='categories-heading'
					heading={`Collections in ${this.props.cityDisplayName}`}
					shadowHeading='Collections'
				/>
				<div className='page-content-wrapper'>
					{sidebar}
					<div className='categories-wrapper'>
						<CategoryCardGrid
							categories={this.props.superCategories}
							className='category-card-grid'
							cityCode={this.props.cityCode}
							appendParams={categoryCardAppendParams}
						/>
					</div>
				</div>
			</div>
		);
	}
}

const makeDesktopCollectionsPage = comp => connectCollectionsPage(comp);

const CollectionsPage = makeDesktopCollectionsPage(CollectionsPageElements);

export default withCookies(CollectionsPage);
