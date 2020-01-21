import React from 'react';
import { withCookies } from 'react-cookie';
import CategoryCardGrid from 'Components/common/categoryCardGrid';
import ShadowHeader from 'Components/desktop/shadowHeading';
import Sidebar from 'Components/common/sidebar';
import CollectionsPageBase, {
	connectCollectionsPage,
	serverFunctions,
} from '../common/collectionsPage';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';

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

const asDesktopCollectionsPage = asDesktopServerPage(serverFunctions);
const makeDesktopCollectionsPage = comp =>
	asDesktopCollectionsPage(connectCollectionsPage(comp));

const CollectionsPage = makeDesktopCollectionsPage(CollectionsPageElements);

export default withCookies(CollectionsPage);
