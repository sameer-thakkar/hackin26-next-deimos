import React from 'react';
import PropTypes from 'prop-types';
/* Comp */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';

class ReadMore extends React.PureComponent {
	static propTypes = {
		children: PropTypes.any,
		lineClamp: PropTypes.number,
		shouldLineClamp: PropTypes.bool,
	};

	static defaultProps = {
		lineClamp: 3,
		width: 200,
	};

	constructor(...args) {
		super(...args);
		this.state = {
			readMore: false,
		};
	}

	readMore = e => {
		e.stopPropagation();
		this.setState({
			readMore: true,
		});
	};

	render() {
		const { readMore } = this.state;
		const { children, lineClamp, shouldLineClamp } = this.props;
		const className = `read-more-text line-clamp-${lineClamp} ${
			!shouldLineClamp || readMore ? 'show-full' : ''
		}`;
		return (
			<div className='read-more-wrapper'>
				<div
					className={className}
					ref={node => {
						this.readMoreWrapper = node;
					}}
				>
					{children}
				</div>
				{shouldLineClamp && !readMore ? (
					<div className='read-more-button-wrapper'>
						<LSpan
							className='read-more-button'
							onClick={this.readMore}
						>
							{strings.PPRM_READ_MORE}
						</LSpan>
					</div>
				) : null}
			</div>
		);
	}
}

export default ReadMore;
