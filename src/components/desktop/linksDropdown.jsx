import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getCategoryUrl } from 'Utils/categoryUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import Conditional from '../common/conditional';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';

class LinksDropdown extends React.PureComponent {
	constructor(props) {
		super(props);
		this.state = {
			currentHoveredItemId: -1,
		};
	}
	onMouseEnter = id => {
		this.setState({ currentHoveredItemId: id });
	};
	onViewAllMouseEnter = () => {
		this.setState({ currentHoveredItemId: -1 });
	};
	getList = () => {
		const { categoriesList, paramLang } = this.props;
		const { currentHoveredItemId } = this.state;
		const listItems = categoriesList.map((item, index) => {
			const id = item.get('id');
			const isCurrentlyHovered = id === currentHoveredItemId;
			return (
				<Link
					key={index}
					href={`/[lang]/category/[id]/?id=${item.get(
						'id',
					)}&lang=${paramLang}`}
					as={getCategoryUrl({
						category: item,
						paramLang,
					})}
				>
					<a
						className={
							isCurrentlyHovered
								? 'one-item current-active'
								: 'one-item'
						}
						onMouseEnter={() => this.onMouseEnter(id)}
					>
						<span className={'header-element-text'}>
							{truncateWithEllipsis({
								text: item.get('displayName'),
								limit: 25,
							})}
						</span>
					</a>
				</Link>
			);
		});
		return <div className='list-div'>{listItems}</div>;
	};
	render = () => {
		const { to, onClick, categoriesList } = this.props;
		if (categoriesList && categoriesList.size > 0) {
			const list = this.getList();
			return (
				<div className='content-wrapper'>
					<div className='right-list'>
						{list}
						<Conditional if={to}>
							<div className='view-all'>
								<Link prefetch={false} href={to}>
									<a
										className={'one-item'}
										onMouseEnter={this.onViewAllMouseEnter}
										onClick={onClick}
									>
										<LSpan>{strings.CMN_SEE_ALL}</LSpan>
									</a>
								</Link>
							</div>
						</Conditional>
					</div>
				</div>
			);
		}
		return null;
	};
}

LinksDropdown.propTypes = {
	categoriesList: PropTypes.object,
	currentCityCode: PropTypes.string,
	to: PropTypes.string,
	paramLang: PropTypes.string,
	onClick: PropTypes.func,
};

export default LinksDropdown;
