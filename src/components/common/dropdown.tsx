import React from 'react';

import Conditional from './conditional';
import EmbedSvg from './embedSVG';
import enhanceWithClickOutside from './outsideClickHoc';

type OwnProps = {
	label?: string;
	open?: boolean;
	selectedIndex?: number;
	onOpen?: (...args: any[]) => any;
	onClose?: (...args: any[]) => any;
	onSelect?: (...args: any[]) => any;
	userFields?: boolean;
	isSeatMap?: boolean;
	dropdownLabel?: string;
	children: React.ReactNode;
};

type Props = OwnProps & typeof Dropdown.defaultProps;

/**
 * Note that the children must be plain JS arrays and **NOT** custom types
 */

class Dropdown extends React.PureComponent<Props> {
	static defaultProps = {
		open: false,
		selectedIndex: 0,
	};

	constructor(props: Props) {
		super(props);
		(
			this as any
		).tourListPageSVG = require('Static/svg/tour-list-page.svg');
	}

	handleClickOutside() {
		if (this.props.open) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			this.props.onClose();
		}
	}

	renderList = () => {
		const { children, onSelect, onClose, selectedIndex, dropdownLabel } =
			this.props;
		return (
			<div className='list'>
				<Conditional if={dropdownLabel && open}>
					<div className='inner-label'>{dropdownLabel}</div>
				</Conditional>
				{(children as any).map((c: any, i: any) => (
					<div
						key={i}
						className='list-item'
						onClick={() => {
							if (selectedIndex !== i) {
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								onSelect(i);
							}
							// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
							onClose();
						}}
					>
						{c}
					</div>
				))}
			</div>
		);
	};

	render() {
		const {
			open,
			selectedIndex,
			children,
			onOpen,
			onClose,
			label,
			isSeatMap,
			userFields,
		} = this.props;
		return (
			<div
				className={`${
					isSeatMap
						? 'core-dropdown-wrapper-seatmap'
						: 'core-dropdown-wrapper'
				}`}
			>
				{label && <div className='core-dropdown-label'>{label}</div>}
				<div
					className={`core-dropdown ${userFields ? 'underline' : ''}`}
				>
					<div
						className={`selected-list-item ${open ? 'open' : ''}`}
						onClick={open ? onClose : onOpen}
					>
						{/* @ts-expect-error TS(2533): Object is possibly 'null' or 'undefined'. */}
						{children[selectedIndex]}
						<div className='core-arrow-wrapper'>
							<EmbedSvg
								className={`dropdown-arrow ${
									open ? 'open' : ''
								}`}
								path={(this as any).tourListPageSVG}
								symbolID={`${
									!isSeatMap
										? 'chevron-down'
										: 'down-no-tail-arrow'
								}`}
							/>
						</div>
					</div>
					{open ? this.renderList() : null}
				</div>
			</div>
		);
	}
}

export default enhanceWithClickOutside(Dropdown);
