import React from 'react';
import PropTypes from 'prop-types';
import PlatformUtils from 'Utils/platformUtils';

import Lspan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { READ_MORE_BOX_MAX_HEIGHT } from 'Constants/constants';

class ReadMoreBox extends React.Component {
	static propTypes = {
		height: PropTypes.number.isRequired, // height in px
		className: PropTypes.string,
		children: PropTypes.node.isRequired,
	};
	constructor(props) {
		super(props);
		this.state = { isExpanded: false };
		this.isDesktop = PlatformUtils.isDesktop();
	}
	toggleState = () => {
		this.setState({ isExpanded: !this.state.isExpanded });
	};
	render() {
		return (
			<div
				className={
					this.isDesktop
						? 'core-read-more-container is-desktop'
						: 'core-read-more-container is-mobile'
				}
			>
				<div
					className={[
						'core-read-more-box',
						this.props.className,
						this.state.isExpanded ? 'open' : 'close',
					]
						.filter(x => !!x)
						.join(' ')}
					style={{
						maxHeight: this.state.isExpanded
							? READ_MORE_BOX_MAX_HEIGHT
							: `${this.props.height}px`,
					}}
				>
					{this.props.children}
				</div>
				{!this.state.isExpanded ? (
					<div
						className='core-read-more-text'
						onClick={this.toggleState}
						style={{
							top: `calc(${this.props.height}px + (${this.props.height}px - (100% - 20px)) * 20)`,
						}}
					>
						<Lspan>{strings.PPRM_READ_MORE}</Lspan>
					</div>
				) : null}
			</div>
		);
	}
}

export default ReadMoreBox;
