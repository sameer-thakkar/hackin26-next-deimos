import React from 'react';
import Link from 'next/link';

import { getCategoryUrl } from 'Utils/categoryUtils';
import { truncateWithEllipsis } from 'Utils/gen';

import { strings } from 'Constants/strings';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
	categoriesList?: any;
	currentCityCode?: string;
	to?: string;
	paramLang?: string;
	onClick?: (...args: any[]) => any;
};

type State = any;

class LinksDropdown extends React.PureComponent<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = {
			currentHoveredItemId: -1,
		};
	}
	onMouseEnter = (id: any) => {
		this.setState({ currentHoveredItemId: id });
	};
	onViewAllMouseEnter = () => {
		this.setState({ currentHoveredItemId: -1 });
	};
	getList = () => {
		const { categoriesList, paramLang } = this.props;
		const { currentHoveredItemId } = this.state;
		const listItems = categoriesList.map((item: any, index: any) => {
			const id = item?.id;
			const isCurrentlyHovered = id === currentHoveredItemId;
			return (
				<Link
					key={index}
					href={`/[lang]/category/[id]/?id=${item?.id}&lang=${paramLang}`}
					// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'Ur... Remove this comment to see the full error message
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
								text: item?.displayName,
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
		if (categoriesList && categoriesList.length > 0) {
			const list = this.getList();
			return (
				<div className='content-wrapper'>
					<div className='right-list'>
						{list}

						<Conditional if={to}>
							<div className='view-all'>
								{/* @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message */}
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

export default LinksDropdown;
