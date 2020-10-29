import React from 'react';
import PropTypes from 'prop-types';
import enhanceWithClickOutside from './outsideClickHoc';
import DropDownItem from './dropDownItem';
import { ChevronDown } from 'Assets/svg/tourListPage';
import { SEARCH_LOCATION } from 'Constants/constants';

class DropDownSelector extends React.Component {
	static propTypes = {
		items: PropTypes.arrayOf(PropTypes.node.isRequired).isRequired,
		defaultSelectedIndex: PropTypes.number.isRequired,
		onSelected: PropTypes.func,
		defaultText: PropTypes.string.isRequired,
		mainText: PropTypes.string,
		className: PropTypes.string,
		onBlurExit: PropTypes.bool,
	};

	state = {
		showHover: false,
	};

	onMouseLeave = () => {
		if (!this.props.onBlurExit) {
			return;
		}
		this.setState({ showHover: false });
	};

	getMainText = () => {
		const {
			defaultSelectedIndex,
			items,
			defaultText,
			mainText,
		} = this.props;
		if (mainText) return mainText;
		if (defaultSelectedIndex >= 0) {
			return items[defaultSelectedIndex];
		}
		return defaultText;
	};

	handleSelect = index => {
		const { defaultSelectedIndex, onSelected } = this.props;
		if (!defaultSelectedIndex || defaultSelectedIndex !== index) {
			onSelected(index);
		}
		this.toggleHover();
	};

	toggleHover = () => {
		this.setState({ showHover: !this.state.showHover });
	};

	handleClickOutside() {
		this.setState({ showHover: false });
	}

	render() {
		const {
			className,
			defaultSelectedIndex,
			items,
			dropdownSearchLocation,
		} = this.props;
		const { showHover } = this.state;
		return (
			<div
				className='dropdown-selector-wrapper'
				onMouseLeave={this.onMouseLeave}
			>
				<div
					className={`dropdown-selector ${className || ''}  
					${dropdownSearchLocation === SEARCH_LOCATION.MID ? 'no-padding-left' : ''}`}
					onClick={this.toggleHover}
				>
					<div
						className={`default-name-wrapper ${
							defaultSelectedIndex >= 0 ? 'selected' : ''
						}`}
					>
						<span>{this.getMainText()}</span>
					</div>
					<div
						className={`dropdown-svg-wrapper ${
							defaultSelectedIndex >= 0 ? '' : 'grayed'
						} ${showHover ? 'hovered' : ''}`.trim()}
					>
						<ChevronDown className='dropdown-svg' />
					</div>
				</div>
				<div className={`drop-down-list ${showHover ? 'hovered' : ''}`}>
					{items.map((item, index) => (
						<DropDownItem
							className={`option ${
								defaultSelectedIndex === index ? 'selected' : ''
							}`}
							key={index}
							item={item}
							index={index}
							onItemClick={this.handleSelect}
							onFocus={this.onFocus}
							onBlur={this.onBlur}
							selected={defaultSelectedIndex === index}
						/>
					))}
				</div>
			</div>
		);
	}
}

export default enhanceWithClickOutside(DropDownSelector);
