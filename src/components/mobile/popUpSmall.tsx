import React from 'react';

type Props = {
    visible?: boolean;
    onClose?: (...args: any[]) => any;
};

class PopUpSmall extends React.Component<Props> {

	/**
	 * Have commented the componentWillReceiveProps life cycle method as it was causing unintended issues.
	 * Need to discuss the initial implementation of this.
	 */
	// componentWillReceiveProps(nextProps) {
	// 	const { visible } = this.props;
	// 	if (nextProps.visible !== visible) {
	// 		removeBodyScroll(nextProps.visible);
	// 	}
	// }

	clickEvent = () => {
		const { onClose } = this.props;
		if (onClose) {
			onClose();
		}
	};

	render() {
		return (
			<div
				className={`core-popup-container ${
					this.props.visible ? 'core-popup-show' : ''
				}`}
			>
				<div
					className='core-popup-background'
					onClick={this.clickEvent}
				/>
				<div className='core-popup-small-body'>
					{this.props.children}
				</div>
			</div>
		);
	}
}

export default PopUpSmall;
