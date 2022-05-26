import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const ToolTipWrapper = styled.div`
	position: relative;
	height: 0;

	.core-tooltip-tl {
		.core-tooltip-container {
			top: 0;
			margin-top: 0.8em;
		}

		.core-tooltip:before {
			top: -0.6em;
			left: 3.25em;
		}
	}

	.core-tooltip-tc {
		position: absolute;
		height: 0;
		left: 50%;
		transform: translateX(-50%);
		margin-top: 2em;
		z-index: 99;

		.core-tooltip-container {
			position: static;
			width: 35em;

			.core-tooltip {
				position: static;

				&:before {
					top: -0.6em;
					right: 2em;
				}
			}
		}
	}

	.core-tooltip-tr {
		.core-tooltip-container {
			margin-top: 0.8em;
		}

		.core-tooltip:before {
			top: -0.6em;
			right: 3.25em;
		}
	}

	.core-tooltip-bl {
		position: absolute;
		left: 0;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 0.8em;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			left: 3.25em;
		}
	}

	.core-tooltip-bc {
		position: absolute;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 2.5em;
			width: 25em;
			left: 0;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			left: 50%;
		}
	}

	.core-tooltip-br {
		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 2.5em;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			right: 3.25em;
		}
	}

	.core-tooltip-l {
		.core-tooltip-container {
			margin-left: 0.8em;
		}

		.core-tooltip:before {
			top: 50%;
			left: -0.6em;
			margin-top: -0.6em;
		}
	}

	.core-tooltip-r {
		.core-tooltip-container {
			margin-right: 0.8em;
		}

		.core-tooltip:before {
			top: 50%;
			right: -0.6em;
			margin-top: -0.6em;
		}
	}

	.core-tooltip-hide {
		display: none;
	}
`;

const ToolTipContainer = styled.div`
	position: absolute;
	width: 25em;
	background-color: white;
	transform: translate(-3em, 0.4em);
`;

const CoreToolTip = styled.div`
	position: relative;
	padding: 1.5em 2em;
	box-shadow: 0 2px 15px 0 rgba(0, 0, 0, 0.1);

	:before {
		content: '';
		bottom: -0.6em;
		left: 56%;
		width: 1.2em;
		height: 1.2em;
		display: none;
		position: absolute;
		background: white;
		transform: rotateZ(45deg);
	}
`;

const ToolTipText = styled.div`
	margin: 0;
	line-height: 1.5em;

	span {
		font-size: 1.2em !important;
	}
`;

class ToolTip extends React.Component {
	static propTypes = {
		children: PropTypes.object,
		position: PropTypes.oneOf([
			'tl',
			'tr',
			'bl',
			'br',
			'l',
			'r',
			'tc',
			'bc',
		]),
		className: PropTypes.string,
		onShow: PropTypes.func,
		onHide: PropTypes.func,
		show: PropTypes.bool,
	};

	UNSAFE_componentWillReceiveProps(nextProps) {
		const { show } = this.props;
		if (show !== nextProps.show) {
			if (show) {
				this.onShow();
			} else {
				this.onHide();
			}
		}
	}

	onShow = () => {
		const { onShow } = this.props;
		if (onShow) onShow();
	};

	onHide = () => {
		const { onHide } = this.props;
		if (onHide) onHide();
	};

	getClass = () => {
		const { position, show, className } = this.props;
		const pos = position || 'bl';
		const hide = show ? '' : 'core-tooltip-hide';
		return `${className || ''} ${hide} core-tooltip-${pos}`;
	};

	render() {
		const { children, onHover } = this.props;
		return (
			<ToolTipWrapper
				className={`${this.getClass()}`}
				onMouseEnter={onHover}
			>
				<ToolTipContainer>
					<CoreToolTip>
						<ToolTipText>{children}</ToolTipText>
					</CoreToolTip>
				</ToolTipContainer>
			</ToolTipWrapper>
		);
	}
}

export default ToolTip;
