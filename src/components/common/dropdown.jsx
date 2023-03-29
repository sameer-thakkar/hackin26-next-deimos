import React from 'react';
import PropTypes from 'prop-types';

import Conditional from './conditional';
import EmbedSvg from './embedSVG';
import enhanceWithClickOutside from './outsideClickHoc';

/**
 * Note that the children must be plain JS arrays and **NOT** custom types
 */

class Dropdown extends React.PureComponent {
	static propTypes = {
		label: PropTypes.string,
		open: PropTypes.bool,
		children: PropTypes.array,
		selectedIndex: PropTypes.number,
		onOpen: PropTypes.func,
		onClose: PropTypes.func,
		onSelect: PropTypes.func,
		userFields: PropTypes.bool,
		isSeatMap: PropTypes.bool,
		dropdownLabel: PropTypes.string,
	};

	static defaultProps = {
		open: false,
		selectedIndex: 0,
	};

	constructor(props) {
		super(props);
		this.tourListPageSVG = require('Static/svg/tour-list-page.svg');
	}

	handleClickOutside() {
		if (this.props.open) {
			this.props.onClose();
		}
	}

	renderList = () => {
		const {
			children,
			onSelect,
			onClose,
			selectedIndex,
			dropdownLabel,
		} = this.props;
		return (
			<div className='list'>
				<Conditional if={dropdownLabel && open}>
					<div className='inner-label'>{dropdownLabel}</div>
				</Conditional>
				{children.map((c, i) => (
					<div
						key={i}
						className='list-item'
						onClick={() => {
							if (selectedIndex !== i) {
								onSelect(i);
							}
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
						{children[selectedIndex]}
						<div className='core-arrow-wrapper'>
							<EmbedSvg
								className={`dropdown-arrow ${
									open ? 'open' : ''
								}`}
								path={this.tourListPageSVG}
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
