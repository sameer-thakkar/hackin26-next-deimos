import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';

class DropDownItem extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		index: PropTypes.number.isRequired,
		item: PropTypes.node.isRequired,
		onItemClick: PropTypes.func.isRequired,
		selected: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.alertSVG = require('../../../static/svg/alert.svg');
	}

	onClick = () => {
		this.props.onItemClick(this.props.index);
	};

	render() {
		const { selected, className, item } = this.props;
		return (
			<div className={className} onClick={this.onClick}>
				<span>{item}</span>
				{selected ? (
					<span className='ticked'>
						<EmbedSVG path={this.alertSVG} symbolID='checkIcon' />
					</span>
				) : null}
			</div>
		);
	}
}

export default DropDownItem;
